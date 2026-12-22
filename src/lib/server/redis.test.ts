import { describe, expect, it } from "vitest";
import { ipAnahtari, json, readJson, tekParametre } from "./redis";

const post = (body: BodyInit, headers: Record<string, string> = {}) =>
  new Request("https://x.test/api/anket", { method: "POST", body, headers, duplex: "half" } as RequestInit);

/** Content-Length başlığı olmadan parça parça gelen gövde */
function akis(parcalar: string[]) {
  const enc = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    start(c) {
      for (const p of parcalar) c.enqueue(enc.encode(p));
      c.close();
    },
  });
}

describe("readJson", () => {
  it("geçerli JSON'u okur", async () => {
    expect(await readJson(post('{"id":"cay-kahve","choice":"a"}'))).toEqual({ id: "cay-kahve", choice: "a" });
  });

  it("bozuk JSON, boş gövde ve bildirilen boyutu aşan gövde null", async () => {
    expect(await readJson(post("{bozuk"))).toBeNull();
    expect(await readJson(post(""))).toBeNull();
    expect(await readJson(new Request("https://x.test/", { method: "POST" }))).toBeNull();
    expect(await readJson(post(JSON.stringify({ x: "a".repeat(600) })), 512)).toBeNull();
  });

  it("sınır karakter değil bayt: çok baytlı harfler de sayılır", async () => {
    const govde = JSON.stringify({ ad: "ş".repeat(200) }); // ~210 karakter, ~410 bayt
    expect(govde.length).toBeLessThan(256);
    expect(await readJson(post(govde), 256)).toBeNull();
    expect(await readJson(post(govde), 512)).toEqual({ ad: "ş".repeat(200) });
  });

  it("Content-Length'siz akış sınırı aşınca okuma kesilir", async () => {
    expect(await readJson(post(akis(['{"a":"', "x".repeat(300), "x".repeat(300), '"}'])), 512)).toBeNull();
    expect(await readJson(post(akis(['{"a":', "1}"])), 512)).toEqual({ a: 1 });
  });

  it("başka siteden gönderilen gövde reddedilir; aynı site ve başlıksız istek kabul", async () => {
    const g = '{"a":1}';
    expect(await readJson(post(g, { "sec-fetch-site": "cross-site" }))).toBeNull();
    expect(await readJson(post(g, { "sec-fetch-site": "same-origin" }))).toEqual({ a: 1 });
    expect(await readJson(post(g, { "sec-fetch-site": "same-site" }))).toEqual({ a: 1 });
    expect(await readJson(post(g, { "sec-fetch-site": "none" }))).toEqual({ a: 1 });
  });
});

describe("tekParametre", () => {
  const r = (q: string) => new Request(`https://x.test/api/istatistik/test${q}`);
  it("yalnızca beklenen parametre varsa değeri döner", () => {
    expect(tekParametre(r("?slug=ask-testi"), "slug")).toBe("ask-testi");
    expect(tekParametre(r(""), "slug")).toBe("");
  });
  it("önbelleği atlatan ek ya da tekrarlanan parametrelerde null", () => {
    expect(tekParametre(r("?slug=ask-testi&_=123"), "slug")).toBeNull();
    expect(tekParametre(r("?slug=a&slug=b"), "slug")).toBeNull();
    expect(tekParametre(r("?id=a"), "slug")).toBeNull();
  });
});

describe("ipAnahtari", () => {
  const ip = (h: Record<string, string>) => ipAnahtari(new Request("https://x.test/", { headers: h }));
  it("ham IP yerine 16 haneli özet; aynı IP aynı anahtar", async () => {
    const a = await ip({ "x-real-ip": "203.0.113.9" });
    expect(a).toMatch(/^[a-f0-9]{16}$/);
    expect(a).not.toContain("203");
    expect(await ip({ "x-forwarded-for": "203.0.113.9, 10.0.0.1" })).toBe(a);
    expect(await ip({ "x-real-ip": "203.0.113.10" })).not.toBe(a);
  });
});

describe("json", () => {
  it("varsayılan no-store, önbellekli yanıt s-maxage taşır", () => {
    expect(json({}).headers.get("Cache-Control")).toBe("no-store");
    expect(json({}, { cache: 60 }).headers.get("Cache-Control")).toBe(
      "public, s-maxage=60, stale-while-revalidate=300",
    );
    expect(json({}, { status: 503 }).status).toBe(503);
  });
});
