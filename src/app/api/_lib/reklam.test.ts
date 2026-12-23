import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Reklam başvuru ucu, bellekte çalışan sahte bir Redis ile (desen: oneri.test.ts). Hız sınırı da sahte:
 * `slidingWindow(adet)` kadar isteğe izin verir, sonra reddeder.
 */

const depo = new Map<string, unknown>();
const ttl = new Map<string, number>();

vi.mock("@upstash/redis", () => {
  type Islem = (...a: never[]) => unknown;
  const komutlar: Record<string, Islem> = {
    set: ((k: string, v: unknown, o?: { ex?: number }) => {
      depo.set(k, structuredClone(v));
      if (o?.ex) ttl.set(k, o.ex);
      return "OK";
    }) as Islem,
    lpush: ((k: string, ...v: string[]) => {
      const l = (depo.get(k) as string[] | undefined) ?? [];
      l.unshift(...v.reverse());
      depo.set(k, l);
      return l.length;
    }) as Islem,
    ltrim: ((k: string, bas: number, son: number) => {
      depo.set(k, ((depo.get(k) as string[] | undefined) ?? []).slice(bas, son + 1));
      return "OK";
    }) as Islem,
    expire: ((k: string, s: number) => {
      ttl.set(k, s);
      return 1;
    }) as Islem,
  };
  class Zincir {
    private islemler: (() => unknown)[] = [];
    constructor() {
      for (const [ad, f] of Object.entries(komutlar))
        (this as Record<string, unknown>)[ad] = (...a: never[]) => {
          this.islemler.push(() => f(...a));
          return this;
        };
    }
    exec() {
      return Promise.resolve(this.islemler.map((f) => f()));
    }
  }
  class Redis {
    multi() {
      return new Zincir();
    }
  }
  return { Redis };
});

vi.mock("@upstash/ratelimit", () => {
  const sayac = new Map<string, number>();
  class Ratelimit {
    private adet: number;
    private prefix: string;
    static slidingWindow(adet: number) {
      return { adet };
    }
    constructor(o: { limiter: { adet: number }; prefix: string }) {
      this.adet = o.limiter.adet;
      this.prefix = o.prefix;
    }
    limit(k: string) {
      const anahtar = `${this.prefix}:${k}`;
      const n = (sayac.get(anahtar) ?? 0) + 1;
      sayac.set(anahtar, n);
      return Promise.resolve({ success: n <= this.adet });
    }
  }
  return { Ratelimit };
});

let ipSayaci = 0;
const istek = (body: unknown, ip = `198.51.100.${++ipSayaci}`, basliklar: Record<string, string> = {}) =>
  new Request("https://x.test/api/reklam", {
    method: "POST",
    headers: { "x-real-ip": ip, "content-type": "application/json", ...basliklar },
    body: JSON.stringify(body),
  });

const gecerli = {
  marka: "Örnek Çiçekçilik",
  eposta: "iletisim@ornek.com.tr",
  paket: "hediye-rehberi",
  site: "https://ornek.com.tr",
  mesaj: "Yılbaşı rehberinde bir ay yer almak istiyoruz.",
  onay: true,
};

beforeEach(() => {
  vi.resetModules();
  depo.clear();
  ttl.clear();
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://ornek.upstash.io");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "gizli-belirtec");
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const uc = () => import("@/app/api/reklam/route");
const GUN_180 = 60 * 60 * 24 * 180;

describe("POST /api/reklam", () => {
  it("geçerli başvuruyu TTL 180 gün ile kuyruğa yazar; IP kayda girmez", async () => {
    const { POST } = await uc();
    const res = await POST(istek(gecerli));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    const kuyruk = depo.get("reklam:kuyruk") as string[];
    expect(kuyruk).toHaveLength(1);
    expect(kuyruk[0]).toMatch(/^[a-f0-9]{12}$/);
    const kayit = depo.get(`reklam:${kuyruk[0]}`) as Record<string, unknown>;
    expect(kayit).toMatchObject({ ...gecerli, site: "https://ornek.com.tr/" });
    expect(Object.keys(kayit).sort()).toEqual(["eposta", "id", "marka", "mesaj", "onay", "paket", "site", "t"]);
    expect(ttl.get(`reklam:${kuyruk[0]}`)).toBe(GUN_180);
    expect(ttl.get("reklam:kuyruk")).toBe(GUN_180);
    expect(JSON.stringify([...depo])).not.toContain("198.51.100");
  });

  it("geçersiz başvuru alan hatalarıyla 400; onaysız kayıt yapılmaz", async () => {
    const { POST } = await uc();
    const res = await POST(istek({ ...gecerli, onay: false, eposta: "yok" }));
    expect(res.status).toBe(400);
    const { hatalar } = await res.json();
    expect(Object.keys(hatalar).sort()).toEqual(["eposta", "onay"]);
    expect((await POST(istek([gecerli]))).status).toBe(400);
    expect((await POST(istek({ ...gecerli, site: "http://ornek.com.tr" }))).status).toBe(400);
    expect(depo.size).toBe(0);
  });

  it("bal küpü dolu: başarılı gibi yanıt, hiçbir şey yazılmaz", async () => {
    const { POST } = await uc();
    const res = await POST(istek({ ...gecerli, ek: "spam" }));
    expect(res.status).toBe(200);
    expect(depo.size).toBe(0);
  });

  it("başka siteden gönderim ve büyük gövde reddedilir", async () => {
    const { POST } = await uc();
    expect((await POST(istek(gecerli, undefined, { "sec-fetch-site": "cross-site" }))).status).toBe(400);
    expect((await POST(istek({ ...gecerli, mesaj: "a".repeat(9000) }))).status).toBe(400);
    expect(depo.size).toBe(0);
  });

  it("aynı IP'den saatte 3 başvuru; 4. istek 429", async () => {
    const { POST } = await uc();
    for (let i = 0; i < 3; i++) expect((await POST(istek(gecerli, "192.0.2.9"))).status).toBe(200);
    const res = await POST(istek(gecerli, "192.0.2.9"));
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBe("3600");
    expect((await POST(istek(gecerli, "192.0.2.10"))).status).toBe(200);
  });

  it("e-posta hiçbir log satırına yazılmaz (Redis hatasında bile)", async () => {
    const loglar: unknown[] = [];
    for (const ad of ["log", "info", "warn", "error"] as const)
      vi.spyOn(console, ad).mockImplementation((...a: unknown[]) => void loglar.push(a));
    const { Redis } = await import("@upstash/redis");
    vi.spyOn(Redis.prototype as unknown as { multi: () => unknown }, "multi").mockImplementation(() => {
      throw new Error(`bağlantı koptu, command was: set reklam:x ${gecerli.eposta}`);
    });
    const { POST } = await uc();
    const res = await POST(istek(gecerli));
    expect(res.status).toBe(503);
    expect(loglar.length).toBeGreaterThan(0);
    expect(JSON.stringify(loglar)).not.toContain(gecerli.eposta);
  });

  it("Redis yapılandırılmamışsa 503", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
    vi.stubEnv("KV_REST_API_URL", "");
    vi.stubEnv("KV_REST_API_TOKEN", "");
    const { POST } = await uc();
    expect((await POST(istek(gecerli))).status).toBe(503);
  });
});
