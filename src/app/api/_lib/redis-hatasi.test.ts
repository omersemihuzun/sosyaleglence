import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { polls } from "@/content/polls";
import { tests } from "@/content/tests";
import { encodeScores } from "@/lib/scoring";

/**
 * Redis yapılandırılmış ama erişilemiyor (zaman aşımı, kota, ağ hatası): hiçbir uç 500'e düşmemeli,
 * istatistikler "kapalı", oyunlar 503 JSON dönmeli; hız sınırı serbest bırakmalı; kayıtta IP olmamalı.
 */

const IP = "203.0.113.77";
const hata = () => {
  const e = new Error(`ERR max daily request limit exceeded, command was: [["evalsha","x",["rl:yaz:${IP}"]]]`);
  e.name = "UpstashError";
  return e;
};

vi.mock("@upstash/redis", () => {
  class Redis {
    constructor() {
      const kendisi: object = new Proxy(
        {},
        {
          get: (_t, ad) => {
            if (ad === "then") return undefined;
            if (ad === "pipeline" || ad === "multi") return () => zincir;
            return () => Promise.reject(hata());
          },
        },
      );
      const zincir: object = new Proxy(
        {},
        { get: (_t, ad) => (ad === "exec" ? () => Promise.reject(hata()) : () => zincir) },
      );
      return kendisi;
    }
  }
  return { Redis };
});

vi.mock("@upstash/ratelimit", () => {
  class Ratelimit {
    static slidingWindow() {
      return {};
    }
    limit() {
      return Promise.reject(hata());
    }
  }
  return { Ratelimit };
});

let kayit: { mock: { calls: unknown[][] } };

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("UPSTASH_REDIS_REST_URL", "https://ornek.upstash.io");
  vi.stubEnv("UPSTASH_REDIS_REST_TOKEN", "gizli-belirtec");
  kayit = vi.spyOn(console, "error").mockImplementation(() => {});
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

const istek = (url: string, body?: unknown) =>
  new Request(`https://x.test${url}`, {
    method: body === undefined ? "GET" : "POST",
    headers: { "x-real-ip": IP, "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
const ctx = <T extends object>(params: T) => ({ params: Promise.resolve(params) }) as never;

function kayitlarTemiz() {
  const satirlar = kayit.mock.calls.map((c) => String(c[0]));
  expect(satirlar.length).toBeGreaterThan(0);
  for (const s of satirlar) {
    expect(() => JSON.parse(s)).not.toThrow();
    expect(s).not.toContain(IP);
    expect(s).not.toContain("gizli-belirtec");
    expect(s).not.toContain("command was");
  }
}

const test0 = tests[0];
const skor = encodeScores(test0, Object.fromEntries(test0.dimensions.map((d) => [d.id, 50])));

describe("Redis hata verirken", () => {
  it("anket GET/POST: istatistik kapalı, önbelleğe alınmaz", async () => {
    const { GET, POST } = await import("../anket/route");
    const g = await GET(istek(`/api/anket?id=${polls[0].id}`));
    expect(g.status).toBe(200);
    expect(g.headers.get("Cache-Control")).toBe("no-store");
    expect(await g.json()).toEqual({ enabled: false });
    const p = await POST(istek("/api/anket", { id: polls[0].id, choice: "a" }));
    expect(p.status).toBe(200);
    expect(await p.json()).toEqual({ enabled: false });
    kayitlarTemiz();
  });

  it("test ve eleme istatistikleri: kapalı", async () => {
    const t = await import("../istatistik/test/route");
    expect(await (await t.GET(istek(`/api/istatistik/test?slug=${test0.slug}`))).json()).toEqual({ enabled: false });
    expect(
      await (await t.POST(istek("/api/istatistik/test", { slug: test0.slug, result: test0.results[0].id }))).json(),
    ).toEqual({ enabled: false });
    const h = await import("../istatistik/huni/route");
    expect((await h.POST(istek("/api/istatistik/huni", { slug: test0.slug, olay: "basla" }))).status).toBe(200);
    kayitlarTemiz();
  });

  it("karşılaştırma ve tanıyor: 503 JSON", async () => {
    const cift = await import("../cift/route");
    const r = await cift.POST(istek("/api/cift", { slug: test0.slug, s: skor, name: "Ayşe" }));
    expect(r.status).toBe(503);
    expect((await r.json()).error).toBeTruthy();
    const kod = await import("../cift/[code]/route");
    expect((await kod.GET(istek("/api/cift/0123456789abcdef"), ctx({ code: "0123456789abcdef" }))).status).toBe(503);
    const tn = await import("../taniyor/[kod]/route");
    expect((await tn.GET(istek("/api/taniyor/0123456789abcdef"), ctx({ kod: "0123456789abcdef" }))).status).toBe(503);
    kayitlarTemiz();
  });

  it("görsel koruması: hız sınırı hata verirse serbest bırakır", async () => {
    const { guardRender } = await import("./guard");
    expect(await guardRender(istek("/api/kart/a/b?s=1-2"))).toBeNull();
    kayitlarTemiz();
  });
});

describe("girdi doğrulama (Redis'e gitmeden)", () => {
  it("skor metin değilse 400 (önceden split hatasıyla 500)", async () => {
    const cift = await import("../cift/route");
    expect((await cift.POST(istek("/api/cift", { slug: test0.slug, s: 5050 }))).status).toBe(400);
    const kod = await import("../cift/[code]/route");
    const r = await kod.POST(istek("/api/cift/0123456789abcdef", { s: ["50"] }), ctx({ code: "0123456789abcdef" }));
    expect(r.status).toBe(400);
  });

  it("istatistik GET'inde ek sorgu parametresi 400", async () => {
    const t = await import("../istatistik/test/route");
    expect((await t.GET(istek(`/api/istatistik/test?slug=${test0.slug}&_=1`))).status).toBe(400);
    const a = await import("../anket/route");
    expect((await a.GET(istek(`/api/anket?id=${polls[0].id}&x=1`))).status).toBe(400);
  });

  it("anket: id metin değilse 400", async () => {
    const a = await import("../anket/route");
    expect((await a.POST(istek("/api/anket", { id: 1, choice: "a" }))).status).toBe(400);
  });
});
