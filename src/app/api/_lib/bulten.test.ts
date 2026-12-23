import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { aboneKimligi, tokenImzala } from "@/lib/bulten-token";

/**
 * Bülten uçları (kayıt → çift onay → çıkış), bellekte çalışan sahte Redis, sahte hız sınırı, sahte `after`
 * (yanıttan sonraki işler sırayla toplanır) ve sahte Resend (fetch) ile.
 */

const depo = new Map<string, unknown>();
const ttl = new Map<string, number>();

vi.mock("@upstash/redis", () => {
  type Islem = (...a: never[]) => unknown;
  const kume = (k: string) => {
    const s = (depo.get(k) as Set<string> | undefined) ?? new Set<string>();
    depo.set(k, s);
    return s;
  };
  const komutlar: Record<string, Islem> = {
    get: ((k: string) => (depo.has(k) ? structuredClone(depo.get(k)) : null)) as Islem,
    set: ((k: string, v: unknown, o?: { ex?: number; nx?: boolean }) => {
      if (o?.nx && depo.has(k)) return null;
      depo.set(k, structuredClone(v));
      if (o?.ex) ttl.set(k, o.ex);
      else ttl.delete(k);
      return "OK";
    }) as Islem,
    exists: ((...k: string[]) => k.filter((x) => depo.has(x)).length) as Islem,
    del: ((...k: string[]) => k.filter((x) => depo.delete(x)).length) as Islem,
    sadd: ((k: string, ...v: string[]) => v.filter((x) => !kume(k).has(x) && kume(k).add(x)).length) as Islem,
    srem: ((k: string, ...v: string[]) => {
      const s = kume(k);
      const n = v.filter((x) => s.delete(x)).length;
      if (s.size === 0) depo.delete(k);
      return n;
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

const sonraki: Promise<unknown>[] = [];
vi.mock("next/server", () => ({
  after: (f: () => unknown) => {
    sonraki.push(Promise.resolve().then(f));
  },
}));
/** Yanıttan sonra çalışan işlerin (e-posta gönderimi) bitmesini bekler */
const sonrakileriBekle = async () => {
  await Promise.all(sonraki.splice(0));
};

type Giden = { url: string; init: RequestInit; govde: { from: string; to: string[]; text: string; html: string } };
let gidenler: Giden[] = [];
let resendDurumu = 200;

const GIZLI = "test-anahtari-en-az-otuz-iki-karakter-uzunlukta";
const EPOSTA = "ayse.yilmaz@ornek.com";

let ipSayaci = 0;
const istek = (
  url: string,
  body?: unknown,
  o: { ip?: string; basliklar?: Record<string, string>; method?: string } = {},
) =>
  new Request(`https://x.test${url}`, {
    method: o.method ?? (body === undefined ? "GET" : "POST"),
    headers: {
      "x-real-ip": o.ip ?? `198.51.100.${++ipSayaci}`,
      "content-type": "application/json",
      ...o.basliklar,
    },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });

beforeEach(() => {
  vi.resetModules();
  depo.clear();
  ttl.clear();
  sonraki.length = 0;
  gidenler = [];
  resendDurumu = 200;
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://ornek.upstash.io");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "gizli-belirtec");
  vi.stubEnv("RESEND_API_KEY", "re_test_anahtar");
  vi.stubEnv("BULTEN_GONDEREN", "Sosyal Eğlence <bulten@sosyaleglence.com>");
  vi.stubEnv("BULTEN_GIZLI", GIZLI);
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: RequestInit) => {
      gidenler.push({ url, init, govde: JSON.parse(String(init.body)) });
      return new Response(JSON.stringify(resendDurumu === 200 ? { id: "e1" } : { message: `kotu ${EPOSTA}` }), {
        status: resendDurumu,
      });
    }),
  );
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

const kayitUcu = () => import("@/app/api/bulten/route");
const onayUcu = () => import("@/app/api/bulten/onay/route");
const cikUcu = () => import("@/app/api/bulten/cik/route");

/** Gönderilen son onay e-postasındaki belirteç */
function sonOnayBelirteci(): string {
  const m = gidenler.at(-1)?.govde.text.match(/\/bulten\/onay\?t=([^\s]+)/);
  if (!m) throw new Error("onay bağlantısı yok");
  return decodeURIComponent(m[1]);
}

async function kayitOl(eposta = EPOSTA, ip?: string) {
  const { POST } = await kayitUcu();
  const res = await POST(istek("/api/bulten", { eposta, onay: true }, { ip }));
  await sonrakileriBekle();
  return res;
}

const bekleyenAnahtarlari = () => [...depo.keys()].filter((k) => k.startsWith("bulten:bekle:"));
const aboneler = () => (depo.get("bulten:aboneler") as Set<string> | undefined) ?? new Set<string>();

describe("ortam değişkenleri yoksa bülten kapalı", () => {
  for (const ad of ["RESEND_API_KEY", "BULTEN_GONDEREN", "BULTEN_GIZLI"]) {
    it(`${ad} eksik: üç uç da 503, hiçbir şey yazılmaz ya da gönderilmez`, async () => {
      vi.stubEnv(ad, "");
      const kayit = await (await kayitUcu()).POST(istek("/api/bulten", { eposta: EPOSTA, onay: true }));
      const onay = await (await onayUcu()).POST(istek("/api/bulten/onay", { t: "a.b" }));
      const cik = await (await cikUcu()).POST(istek("/api/bulten/cik?t=a.b", "", { method: "POST" }));
      for (const r of [kayit, onay, cik]) expect(r.status).toBe(503);
      expect(depo.size).toBe(0);
      expect(gidenler).toHaveLength(0);
    });
  }

  it("Redis yapılandırılmamışsa kayıt 503", async () => {
    vi.stubEnv("UPSTASH_REDIS_REST_URL", "");
    vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "");
    vi.stubEnv("KV_REST_API_URL", "");
    vi.stubEnv("KV_REST_API_TOKEN", "");
    expect((await kayitOl()).status).toBe(503);
    expect(gidenler).toHaveLength(0);
  });
});

describe("POST /api/bulten (çift onayın ilk adımı)", () => {
  it("adresi 48 saatlik bekleyen kayda yazar ve doğrulama e-postası gönderir; abonelik başlamaz", async () => {
    const res = await kayitOl("  Ayse.Yilmaz@Ornek.com ");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });

    const [anahtar] = bekleyenAnahtarlari();
    expect(anahtar).toBe(`bulten:bekle:${await aboneKimligi(GIZLI, EPOSTA)}`);
    const kayit = depo.get(anahtar) as Record<string, unknown>;
    expect(Object.keys(kayit).sort()).toEqual(["e", "n", "s"]);
    expect(kayit.e).toBe(EPOSTA);
    expect(ttl.get(anahtar)).toBe(48 * 60 * 60);
    expect(aboneler().size).toBe(0);
    // Redis'te IP ya da adres içeren anahtar yok (adres yalnızca kaydın değerinde)
    expect([...depo.keys()].join(" ")).not.toMatch(/ornek\.com|198\.51\.100/);

    expect(gidenler).toHaveLength(1);
    const [giden] = gidenler;
    expect(giden.url).toBe("https://api.resend.com/emails");
    expect((giden.init.headers as Record<string, string>).Authorization).toBe("Bearer re_test_anahtar");
    expect((giden.init.headers as Record<string, string>)["Idempotency-Key"]).toMatch(/^bulten-onay-/);
    expect(giden.govde.to).toEqual([EPOSTA]);
    expect(giden.govde.from).toBe("Sosyal Eğlence <bulten@sosyaleglence.com>");
    // Bağlantıda adres yok
    expect(giden.govde.text).toMatch(/https:\/\/sosyaleglence\.com\/bulten\/onay\?t=[A-Za-z0-9_.-]+/);
    expect(sonOnayBelirteci()).not.toContain("ornek");
  });

  it("aynı yanıt kuralı: yeni, bekleyen ve zaten abone adres için yanıt birebir aynı", async () => {
    const yanitlar: string[] = [];
    const yaz = async (r: Response) => yanitlar.push(`${r.status} ${await r.text()} ${r.headers.get("cache-control")}`);

    await yaz(await kayitOl()); // yeni
    await yaz(await kayitOl()); // 15 dakika içinde tekrar: e-posta gitmez
    expect(gidenler).toHaveLength(1);

    const { POST } = await onayUcu();
    expect((await POST(istek("/api/bulten/onay", { t: sonOnayBelirteci() }))).status).toBe(200);
    depo.delete(`bulten:son:${await aboneKimligi(GIZLI, EPOSTA)}`);
    await yaz(await kayitOl()); // zaten abone: e-posta gitmez, bekleyen kayıt açılmaz
    expect(gidenler).toHaveLength(1);
    expect(bekleyenAnahtarlari()).toHaveLength(0);

    await yaz(await kayitOl("baska@ornek.com")); // başka yeni adres
    expect(gidenler).toHaveLength(2);
    expect(new Set(yanitlar).size).toBe(1);
  });

  it("onay kutusu zorunlu ve gerçekten true olmalı; geçersiz e-posta 400", async () => {
    const { POST } = await kayitUcu();
    for (const govde of [
      { eposta: EPOSTA },
      { eposta: EPOSTA, onay: false },
      { eposta: EPOSTA, onay: "true" },
      { eposta: EPOSTA, onay: 1 },
    ]) {
      const res = await POST(istek("/api/bulten", govde));
      expect(res.status).toBe(400);
      expect((await res.json()).hatalar.onay).toEqual(expect.any(String));
    }
    for (const eposta of ["ayse", "ayse@ornek", `${"a".repeat(250)}@ornek.com`, 5]) {
      const res = await POST(istek("/api/bulten", { eposta, onay: true }));
      expect(res.status).toBe(400);
      expect((await res.json()).hatalar.eposta).toEqual(expect.any(String));
    }
    expect((await POST(istek("/api/bulten", [EPOSTA]))).status).toBe(400);
    expect((await POST(istek("/api/bulten", "{bozuk"))).status).toBe(400);
    expect(depo.size).toBe(0);
    expect(gidenler).toHaveLength(0);
  });

  it("bal küpü dolu: aynı başarılı yanıt, hiçbir şey yazılmaz ya da gönderilmez", async () => {
    const { POST } = await kayitUcu();
    const res = await POST(istek("/api/bulten", { eposta: EPOSTA, onay: true, ek: "http://spam" }));
    await sonrakileriBekle();
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(depo.size).toBe(0);
    expect(gidenler).toHaveLength(0);
  });

  it("başka siteden gönderim ve büyük gövde reddedilir", async () => {
    const { POST } = await kayitUcu();
    const govde = { eposta: EPOSTA, onay: true };
    expect((await POST(istek("/api/bulten", govde, { basliklar: { "sec-fetch-site": "cross-site" } }))).status).toBe(
      400,
    );
    expect((await POST(istek("/api/bulten", { ...govde, x: "a".repeat(2000) }))).status).toBe(400);
    expect(depo.size).toBe(0);
  });

  it("aynı IP'den saatte 5 kayıt isteği; 6. istek 429", async () => {
    for (let i = 0; i < 5; i++) expect((await kayitOl(`kisi${i}@ornek.com`, "192.0.2.7")).status).toBe(200);
    const res = await kayitOl("kisi9@ornek.com", "192.0.2.7");
    expect(res.status).toBe(429);
    expect(res.headers.get("Retry-After")).toBe("3600");
    expect((await kayitOl("kisi9@ornek.com", "192.0.2.8")).status).toBe(200);
  });

  it("Resend hata verirse yanıt yine aynı; kayıtta e-posta adresi yok", async () => {
    resendDurumu = 422;
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const res = await kayitOl();
    expect(res.status).toBe(200);
    expect(spy).toHaveBeenCalledTimes(1);
    const satir = String(spy.mock.calls[0][0]);
    expect(JSON.parse(satir)).toMatchObject({ seviye: "hata", olay: "api/bulten/eposta" });
    expect(satir).toContain("422");
    expect(satir).not.toMatch(/ornek|ayse/);
  });
});

describe("POST /api/bulten/onay (çift onayın ikinci adımı)", () => {
  it("onaylanan adres aktif abone olur: yalnızca e-posta, onay zamanı, metin sürümü", async () => {
    await kayitOl();
    const t = sonOnayBelirteci();
    const { POST } = await onayUcu();
    const res = await POST(istek("/api/bulten/onay", { t }));
    expect(res.status).toBe(200);
    const k = await aboneKimligi(GIZLI, EPOSTA);
    const abone = depo.get(`bulten:abone:${k}`) as Record<string, unknown>;
    expect(Object.keys(abone).sort()).toEqual(["e", "s", "t"]);
    expect(abone).toMatchObject({ e: EPOSTA, s: expect.any(String), t: expect.any(Number) });
    expect(ttl.has(`bulten:abone:${k}`)).toBe(false); // abonelik sürdükçe
    expect([...aboneler()]).toEqual([k]);
    expect(bekleyenAnahtarlari()).toHaveLength(0);

    // Aynı bağlantı ikinci kez: sonuç aynı, kayıt değişmez
    expect((await POST(istek("/api/bulten/onay", { t }))).status).toBe(200);
    expect(depo.get(`bulten:abone:${k}`)).toEqual(abone);
  });

  it("onaylanmadan abone olunmaz; kurcalanan, süresi geçen ya da eski bağlantı 410", async () => {
    await kayitOl();
    const t = sonOnayBelirteci();
    const { POST } = await onayUcu();
    const [govde, imza] = t.split(".");
    const kurcalanmis = `${govde}.${imza.slice(0, -2)}${imza.endsWith("AA") ? "BB" : "AA"}`;
    expect((await POST(istek("/api/bulten/onay", { t: kurcalanmis }))).status).toBe(410);
    expect((await POST(istek("/api/bulten/onay", { t: 5 }))).status).toBe(410);

    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(Date.now() + 48 * 60 * 60 * 1000 + 1000);
    expect((await POST(istek("/api/bulten/onay", { t }))).status).toBe(410);
    vi.useRealTimers();

    // Yeni kayıt isteği eski bağlantıyı geçersiz kılar (tek kullanımlık değer değişir)
    depo.delete(`bulten:son:${await aboneKimligi(GIZLI, EPOSTA)}`);
    await kayitOl();
    expect((await POST(istek("/api/bulten/onay", { t }))).status).toBe(410);
    expect(aboneler().size).toBe(0);
    expect((await POST(istek("/api/bulten/onay", { t: sonOnayBelirteci() }))).status).toBe(200);
    expect(aboneler().size).toBe(1);
  });

  it("çıkış belirteciyle onay yapılamaz; başka siteden istek reddedilir", async () => {
    await kayitOl();
    const k = await aboneKimligi(GIZLI, EPOSTA);
    const { POST } = await onayUcu();
    const cik = await tokenImzala(GIZLI, { a: "cik", i: k });
    expect((await POST(istek("/api/bulten/onay", { t: cik }))).status).toBe(410);
    expect(
      (
        await POST(
          istek("/api/bulten/onay", { t: sonOnayBelirteci() }, { basliklar: { "sec-fetch-site": "cross-site" } }),
        )
      ).status,
    ).toBe(400);
    expect(aboneler().size).toBe(0);
  });
});

describe("/api/bulten/cik (abonelikten çıkış)", () => {
  async function abone() {
    await kayitOl();
    await (await onayUcu()).POST(istek("/api/bulten/onay", { t: sonOnayBelirteci() }));
    const k = await aboneKimligi(GIZLI, EPOSTA);
    return { k, t: await tokenImzala(GIZLI, { a: "cik", i: k }) };
  }

  it("RFC 8058 tek tık POST: kayıt ve e-posta kalıcı silinir; tekrar etmek güvenli", async () => {
    const { k, t } = await abone();
    const { POST } = await cikUcu();
    const tekTik = () =>
      POST(
        istek(`/api/bulten/cik?t=${encodeURIComponent(t)}`, "List-Unsubscribe=One-Click", {
          basliklar: { "content-type": "application/x-www-form-urlencoded" },
        }),
      );
    const res = await tekTik();
    expect(res.status).toBe(200);
    expect(depo.has(`bulten:abone:${k}`)).toBe(false);
    expect(aboneler().size).toBe(0);
    expect(JSON.stringify([...depo.values()])).not.toContain("ornek.com");
    expect((await tekTik()).status).toBe(200);
  });

  it("geçersiz belirteç, onay belirteci ya da fazladan parametre 400; hiçbir şey silinmez", async () => {
    const { k, t } = await abone();
    const { POST } = await cikUcu();
    const onayT = await tokenImzala(GIZLI, { a: "onay", i: k, n: "aabbccddeeff00112233", x: 2e9 });
    for (const url of [
      "/api/bulten/cik",
      "/api/bulten/cik?t=bozuk",
      `/api/bulten/cik?t=${encodeURIComponent(onayT)}`,
      `/api/bulten/cik?t=${encodeURIComponent(t)}&x=1`,
    ])
      expect((await POST(istek(url, "", { method: "POST" }))).status, url).toBe(400);
    expect(depo.has(`bulten:abone:${k}`)).toBe(true);
  });

  it("GET hiçbir şey silmez, onay düğmeli sayfaya yönlendirir", async () => {
    const { k, t } = await abone();
    const { GET } = await cikUcu();
    const res = GET(istek(`/api/bulten/cik?t=${encodeURIComponent(t)}`));
    expect(res.status).toBe(303);
    expect(res.headers.get("location")).toBe(`https://x.test/bulten/cik?t=${encodeURIComponent(t)}`);
    expect(depo.has(`bulten:abone:${k}`)).toBe(true);
  });
});
