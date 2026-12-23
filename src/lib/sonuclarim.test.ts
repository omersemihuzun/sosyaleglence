import { describe, expect, it } from "vitest";
import { cozumYuzdesi, onerileriSec, sonuclariCoz, type KatalogTest } from "./sonuclarim";

const test = (slug: string, ...results: string[]): KatalogTest => ({
  slug,
  title: slug,
  summary: "",
  emoji: "🧠",
  color: "#000",
  questions: 10,
  results: results.map((id) => ({ id, name: id, emoji: "✨" })),
});

const katalog = [test("a", "x", "y"), test("b", "z"), test("c", "w"), test("d", "v"), test("e", "u")];

describe("sonuclariCoz", () => {
  it("geçerli kayıtları en yeni önce, skorlu bağlantıyla döndürür", () => {
    const out = sonuclariCoz(
      [
        ["sonuc:a", JSON.stringify({ result: "y", s: "10-20-30", at: 1000 })],
        ["sonuc:b", JSON.stringify({ result: "z", s: "5-6", at: 2000 })],
      ],
      katalog,
    );
    expect(out.map((c) => c.test.slug)).toEqual(["b", "a"]);
    expect(out[1].href).toBe("/testler/a/sonuc/y?s=10-20-30");
    expect(out[1].at).toBe(1000);
  });

  it("tarihi olmayan eski kayıtları kabul eder ve sona koyar", () => {
    const out = sonuclariCoz(
      [
        ["sonuc:a", JSON.stringify({ result: "x", s: "1-2" })],
        ["sonuc:b", JSON.stringify({ result: "z", s: "3-4", at: 5 })],
      ],
      katalog,
    );
    expect(out.map((c) => [c.test.slug, c.at])).toEqual([
      ["b", 5],
      ["a", null],
    ]);
  });

  it("bozuk, bilinmeyen ve başka önekli kayıtları atlar", () => {
    const out = sonuclariCoz(
      [
        ["sonuc:a", "{bozuk"],
        ["sonuc:yok", JSON.stringify({ result: "x" })],
        ["sonuc:a", JSON.stringify({ result: "olmayan" })],
        ["sonuc:b", null],
        ["sonuc:c", "null"],
        ["sayildi:t:a", "123"],
        ["eleme:a", JSON.stringify({ result: "x" })],
      ],
      katalog,
    );
    expect(out).toEqual([]);
  });

  it("biçimi bozuk skoru bağlantıya eklemez", () => {
    const [c] = sonuclariCoz([["sonuc:a", JSON.stringify({ result: "x", s: "<script>", at: "dün" })]], katalog);
    expect(c.href).toBe("/testler/a/sonuc/x");
    expect(c.at).toBeNull();
  });
});

describe("onerileriSec", () => {
  it("çözülmemiş testlerden üç tane önerir", () => {
    const cozulen = sonuclariCoz([["sonuc:b", JSON.stringify({ result: "z" })]], katalog);
    expect(onerileriSec(katalog, cozulen).map((t) => t.slug)).toEqual(["a", "c", "d"]);
  });

  it("hepsi çözüldüyse boş döner", () => {
    const cozulen = sonuclariCoz(
      katalog.map((t) => [`sonuc:${t.slug}`, JSON.stringify({ result: t.results[0].id })]),
      katalog,
    );
    expect(onerileriSec(katalog, cozulen)).toEqual([]);
  });
});

describe("cozumYuzdesi", () => {
  it("yuvarlanmış yüzde verir", () => {
    expect(cozumYuzdesi(3, 27)).toBe(11);
    expect(cozumYuzdesi(27, 27)).toBe(100);
  });
  it("boş katalogda ve hiç çözülmemişken 0, taşmada 100", () => {
    expect(cozumYuzdesi(0, 27)).toBe(0);
    expect(cozumYuzdesi(3, 0)).toBe(0);
    expect(cozumYuzdesi(5, 4)).toBe(100);
  });
});
