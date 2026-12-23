import { describe, expect, it } from "vitest";
import { textLength } from "@/lib/jsonld";
import { articles } from "./articles";
import { brackets } from "./brackets";
import { ciftOyunlari } from "./cift";
import { guides } from "./gifts/guides";
import { konuIcerikSayisi, konular } from "./konular";
import { tests } from "./tests";

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const dupes = (list: string[]) => list.filter((x, i) => list.indexOf(x) !== i);
const kelimeSayisi = (paragraflar: string[]) => paragraflar.join(" ").split(/\s+/).filter(Boolean).length;

const varOlanlar = {
  test: new Set(tests.map((t) => t.slug)),
  makale: new Set(articles.map((a) => a.slug)),
  cift: new Set(ciftOyunlari.map((o) => o.slug)),
  eleme: new Set(brackets.map((b) => b.slug)),
  hediye: new Set(guides.map((g) => g.slug)),
};

describe("konular", () => {
  it("slug'lar benzersiz ve URL güvenli", () => {
    const slugs = konular.map((k) => k.slug);
    expect(dupes(slugs)).toEqual([]);
    for (const s of slugs) expect(s).toMatch(SLUG);
  });

  it("başlıklar ve meta başlıklar benzersiz", () => {
    expect(dupes(konular.map((k) => k.baslik))).toEqual([]);
    expect(dupes(konular.map((k) => k.metaTitle))).toEqual([]);
  });

  it("8–12 konu var", () => {
    expect(konular.length).toBeGreaterThanOrEqual(8);
    expect(konular.length).toBeLessThanOrEqual(12);
  });

  describe.each(konular.map((k) => [k.slug, k] as const))("%s", (_, k) => {
    it("meta başlık en fazla 60, açıklama 70–160 karakter", () => {
      expect(textLength(k.metaTitle)).toBeLessThanOrEqual(60);
      expect(textLength(k.metaDescription)).toBeGreaterThanOrEqual(70);
      expect(textLength(k.metaDescription)).toBeLessThanOrEqual(160);
    });

    it("giriş metni 150–300 kelime", () => {
      const n = kelimeSayisi(k.giris);
      expect(n, `${k.slug}: ${n} kelime`).toBeGreaterThanOrEqual(150);
      expect(n, `${k.slug}: ${n} kelime`).toBeLessThanOrEqual(300);
    });

    it("bağlanan her içerik var ve tekrar etmiyor", () => {
      const listeler: [keyof typeof varOlanlar, string[]][] = [
        ["test", k.testler],
        ["makale", k.makaleler],
        ["cift", k.ciftOyunlari ?? []],
        ["eleme", k.elemeler ?? []],
        ["hediye", k.hediyeRehberleri ?? []],
      ];
      for (const [tur, slugs] of listeler) {
        expect(dupes(slugs), `${tur} tekrar ediyor`).toEqual([]);
        for (const s of slugs) expect(varOlanlar[tur].has(s), `${tur} bulunamadı: ${s}`).toBe(true);
      }
    });

    it("en az 3 içerik bağlıyor", () => {
      expect(konuIcerikSayisi(k)).toBeGreaterThanOrEqual(3);
    });

    it("3–5 SSS var ve sorular benzersiz", () => {
      expect(k.sss.length).toBeGreaterThanOrEqual(3);
      expect(k.sss.length).toBeLessThanOrEqual(5);
      expect(dupes(k.sss.map((f) => f.q))).toEqual([]);
    });

    it("diğer bağlantılar site içi", () => {
      for (const l of k.digerBaglantilar ?? []) expect(l.href).toMatch(/^\/[a-z0-9-/]*$/);
    });
  });
});
