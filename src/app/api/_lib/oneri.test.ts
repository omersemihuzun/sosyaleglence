import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { siradakiAdaylar } from "@/content/siradaki-testler";

/**
 * Öneri ve sıradaki test oylaması uçları, bellekte çalışan sahte bir Redis ile. Hız sınırı da sahte:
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
    hincrby: ((k: string, alan: string, n: number) => {
      const h = (depo.get(k) as Record<string, number> | undefined) ?? {};
      h[alan] = (h[alan] ?? 0) + n;
      depo.set(k, h);
      return h[alan];
    }) as Islem,
    hgetall: ((k: string) => {
      const h = depo.get(k) as Record<string, number> | undefined;
      return h ? { ...h } : null;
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
    constructor() {
      for (const [ad, f] of Object.entries(komutlar))
        (this as Record<string, unknown>)[ad] = (...a: never[]) => Promise.resolve(f(...a));
    }
    multi() {
      return new Zincir();
    }
    pipeline() {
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
const istek = (url: string, body?: unknown, ip = `198.51.100.${++ipSayaci}`, basliklar: Record<string, string> = {}) =>
  new Request(`https://x.test${url}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { "x-real-ip": ip, "content-type": "application/json", ...basliklar },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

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

const oneriUcu = () => import("@/app/api/oneri/route");
const oyUcu = () => import("@/app/api/oneri/oy/route");

describe("POST /api/oneri", () => {
  it("geçerli öneriyi TTL ile kuyruğa yazar; IP kayda girmez", async () => {
    const { POST } = await oneriUcu();
    const res = await POST(istek("/api/oneri", { tur: "test", baslik: "Hangi dizi karakterisin?", rumuz: "Kedi" }));
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    const kuyruk = depo.get("oneri:kuyruk") as string[];
    expect(kuyruk).toHaveLength(1);
    const kayit = depo.get(`oneri:${kuyruk[0]}`) as Record<string, unknown>;
    expect(kayit).toMatchObject({ tur: "test", baslik: "Hangi dizi karakterisin?", rumuz: "Kedi" });
    expect(Object.keys(kayit).sort()).toEqual(["baslik", "id", "rumuz", "t", "tur"]);
    expect(ttl.get(`oneri:${kuyruk[0]}`)).toBe(60 * 60 * 24 * 90);
    expect(ttl.get("oneri:kuyruk")).toBe(60 * 60 * 24 * 90);
    expect(JSON.stringify([...depo])).not.toContain("198.51.100");
  });

  it("geçersiz öneri alan hatalarıyla 400; bağlantılı metin reddedilir", async () => {
    const { POST } = await oneriUcu();
    const res = await POST(istek("/api/oneri", { tur: "genel", metin: "Buraya bakın: www.ornek.org lütfen" }));
    expect(res.status).toBe(400);
    expect((await res.json()).hatalar.metin).toContain("Bağlantı");
    expect((await POST(istek("/api/oneri", ["dizi"]))).status).toBe(400);
    expect(depo.size).toBe(0);
  });

  it("düzeltme bildirimi sayfa yoluyla kaydedilir; başka alan adı 400", async () => {
    const { POST } = await oneriUcu();
    const res = await POST(
      istek("/api/oneri", {
        tur: "duzeltme",
        metin: "Üçüncü maddede yazım hatası var.",
        sayfa: "/rehber/ghosting-nedir",
      }),
    );
    expect(res.status).toBe(200);
    const [id] = depo.get("oneri:kuyruk") as string[];
    expect(depo.get(`oneri:${id}`)).toMatchObject({ tur: "duzeltme", sayfa: "/rehber/ghosting-nedir" });

    const kotu = await POST(
      istek("/api/oneri", {
        tur: "duzeltme",
        metin: "Üçüncü maddede yazım hatası var.",
        sayfa: "https://kotu.example/x",
      }),
    );
    expect(kotu.status).toBe(400);
    expect((await kotu.json()).hatalar.sayfa).toEqual(expect.any(String));
    expect((depo.get("oneri:kuyruk") as string[]).length).toBe(1);
  });

  it("bal küpü dolu: başarılı gibi yanıt, hiçbir şey yazılmaz", async () => {
    const { POST } = await oneriUcu();
    const res = await POST(istek("/api/oneri", { tur: "genel", metin: "Bot metni burada yazıyor", ek: "http://spam" }));
    expect(res.status).toBe(200);
    expect(depo.size).toBe(0);
  });

  it("başka siteden gönderim ve büyük gövde reddedilir", async () => {
    const { POST } = await oneriUcu();
    const govde = { tur: "genel", metin: "Gece modu eklenirse çok iyi olur." };
    expect((await POST(istek("/api/oneri", govde, undefined, { "sec-fetch-site": "cross-site" }))).status).toBe(400);
    expect((await POST(istek("/api/oneri", { ...govde, metin: "a".repeat(5000) }))).status).toBe(400);
  });

  it("aynı IP'den saatte 5 öneri; 6. istek 429", async () => {
    const { POST } = await oneriUcu();
    const govde = { tur: "bmo", a: "Çay", b: "Kahve" };
    for (let i = 0; i < 5; i++) expect((await POST(istek("/api/oneri", govde, "192.0.2.9"))).status).toBe(200);
    const res = await POST(istek("/api/oneri", govde, "192.0.2.9"));
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBe("3600");
    expect((await POST(istek("/api/oneri", govde, "192.0.2.10"))).status).toBe(200);
  });

  it("Redis yapılandırılmamışsa 503", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
    vi.stubEnv("KV_REST_API_URL", "");
    vi.stubEnv("KV_REST_API_TOKEN", "");
    const { POST } = await oneriUcu();
    expect((await POST(istek("/api/oneri", { tur: "bmo", a: "Çay", b: "Kahve" }))).status).toBe(503);
  });
});

describe("/api/oneri/oy", () => {
  const [ilk, ikinci] = siradakiAdaylar;

  it("oy sayar ve yalnızca listedeki adayları döner", async () => {
    const { GET, POST } = await oyUcu();
    depo.set("oy:siradaki", { "eski-aday": 50, [ikinci.id]: -3 });
    const res = await POST(istek("/api/oneri/oy", { id: ilk.id }));
    expect(res.status).toBe(200);
    const { oylar } = await res.json();
    expect(Object.keys(oylar).sort()).toEqual(siradakiAdaylar.map((a) => a.id).sort());
    expect(oylar[ilk.id]).toBe(1);
    expect(oylar[ikinci.id]).toBe(0);

    const g = await GET(istek("/api/oneri/oy"));
    expect(await g.json()).toMatchObject({ enabled: true, oylar: { [ilk.id]: 1 } });
    expect(g.headers.get("Cache-Control")).toContain("s-maxage=30");
  });

  it("bilinmeyen aday ve sorgu parametresi 400", async () => {
    const { GET, POST } = await oyUcu();
    expect((await POST(istek("/api/oneri/oy", { id: "ask-testi" }))).status).toBe(400);
    expect((await POST(istek("/api/oneri/oy", { id: 5 }))).status).toBe(400);
    expect((await GET(istek("/api/oneri/oy?_=1"))).status).toBe(400);
    expect(depo.size).toBe(0);
  });

  it("IP başına dakikada 10 oy", async () => {
    const { POST } = await oyUcu();
    for (let i = 0; i < 10; i++)
      expect((await POST(istek("/api/oneri/oy", { id: ilk.id }, "192.0.2.50"))).status).toBe(200);
    expect((await POST(istek("/api/oneri/oy", { id: ilk.id }, "192.0.2.50"))).status).toBe(429);
  });

  it("Redis yoksa GET kapalı, POST 503", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
    vi.stubEnv("KV_REST_API_URL", "");
    vi.stubEnv("KV_REST_API_TOKEN", "");
    const { GET, POST } = await oyUcu();
    expect(await (await GET(istek("/api/oneri/oy"))).json()).toEqual({ enabled: false });
    expect((await POST(istek("/api/oneri/oy", { id: ilk.id }))).status).toBe(503);
  });
});
