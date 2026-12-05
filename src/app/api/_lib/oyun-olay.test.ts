import { describe, expect, it } from "vitest";
import { brackets } from "@/content/brackets";
import { ciftOyunlari } from "@/content/cift";
import { oyunAnahtari, oyunOlayiniDogrula } from "./oyun-olay";

describe("oyunOlayiniDogrula", () => {
  it("bütün çift oyunlarını ve eleme turnuvalarını kabul eder", () => {
    for (const o of ciftOyunlari) {
      expect(oyunOlayiniDogrula({ tur: "cift", slug: o.slug, olay: "basla" })).toEqual({
        tur: "cift",
        slug: o.slug,
        olay: "basla",
      });
    }
    for (const b of brackets) {
      expect(oyunOlayiniDogrula({ tur: "eleme", slug: b.slug, olay: "bitir" })?.slug).toBe(b.slug);
    }
  });

  it("istemcinin kullandığı sabit çift oyunu adresleri listede", () => {
    for (const slug of [
      "beni-ne-kadar-taniyorsun",
      "sohbet-kartlari",
      "dogruluk-mu-cesaret-mi",
      "hangimiz-daha-cok",
      "randevu-carki",
    ]) {
      expect(oyunOlayiniDogrula({ tur: "cift", slug, olay: "basla" })).not.toBeNull();
    }
  });

  it("türü ve slug'ı eşleşmeyen, bilinmeyen ya da bozuk gövdeyi reddeder", () => {
    const eleme = brackets[0].slug;
    const cift = ciftOyunlari[0].slug;
    for (const body of [
      null,
      "metin",
      42,
      [],
      {},
      { tur: "cift", slug: eleme, olay: "basla" },
      { tur: "eleme", slug: cift, olay: "basla" },
      { tur: "test", slug: cift, olay: "basla" },
      { tur: "cift", slug: cift, olay: "birak" },
      { tur: "cift", slug: "olmayan-oyun", olay: "basla" },
      { tur: "cift", slug: "../" + cift, olay: "basla" },
      { tur: "cift", slug: "x".repeat(65), olay: "bitir" },
      { tur: "cift", slug: 1, olay: "bitir" },
      { tur: "eleme", slug: "__proto__", olay: "bitir" },
    ]) {
      expect(oyunOlayiniDogrula(body), JSON.stringify(body)).toBeNull();
    }
  });
});

describe("oyunAnahtari", () => {
  it("tür ve slug ile hash anahtarı üretir", () => {
    expect(oyunAnahtari({ tur: "eleme", slug: "yemek" })).toBe("o:eleme:yemek");
  });
});
