import { describe, expect, it } from "vitest";
import { polls } from "@/content/polls";
import { tests } from "@/content/tests";
import {
  ACIKLAMA_SINIRI,
  gununSorusuMetni,
  hashtagYap,
  sonucKaruseliMetni,
  tamMetin,
  testTanitimMetni,
  type SosyalMetin,
} from "./sosyal-metin";

function etiketKurallari(m: SosyalMetin) {
  expect(m.hashtagler.length).toBeGreaterThanOrEqual(5);
  expect(m.hashtagler.length).toBeLessThanOrEqual(8);
  expect(new Set(m.hashtagler).size).toBe(m.hashtagler.length);
  for (const h of m.hashtagler) expect(h).toMatch(/^#[\p{Ll}\p{N}]+$/u);
  expect(m.hashtagler).toContain("#sosyaleglence");
  expect(tamMetin(m).length).toBeLessThanOrEqual(ACIKLAMA_SINIRI);
}

describe("hashtagYap", () => {
  it("Türkçe küçük harfe çevirir, boşluk ve noktalama atar", () => {
    expect(hashtagYap("Ne Kadar Kıskançsın?")).toBe("#nekadarkıskançsın");
    expect(hashtagYap("İlişki Testi")).toBe("#ilişkitesti");
    expect(hashtagYap("Exine Yazar mısın? 2.0")).toBe("#exineyazarmısın20");
  });
  it("harf kalmazsa null", () => {
    expect(hashtagYap("?! 🙂")).toBeNull();
    expect(hashtagYap("")).toBeNull();
  });
});

describe("gununSorusuMetni", () => {
  it("iki seçenek, yorum çağrısı ve adres metinde", () => {
    const p = polls[0];
    const m = gununSorusuMetni(p);
    expect(m.metin).toContain(p.a);
    expect(m.metin).toContain(p.b);
    expect(m.metin).toContain("yorumlara yaz");
    expect(m.metin).toContain("sosyaleglence.com/gunun-sorusu");
    expect(m.hashtagler).toContain("#gününsorusu");
  });
  it("tüm sorularda hashtag kuralları ve uzunluk sınırı", () => {
    for (const p of polls) etiketKurallari(gununSorusuMetni(p));
  });
  it("deterministik ve host değiştirilebilir", () => {
    expect(gununSorusuMetni(polls[3])).toEqual(gununSorusuMetni(polls[3]));
    expect(gununSorusuMetni(polls[3], "ornek.test").metin).toContain("ornek.test/gunun-sorusu");
  });
});

describe("test metinleri", () => {
  it("tanıtım metni başlık, soru/sonuç sayısı ve test adresini içerir", () => {
    const t = tests[0];
    const m = testTanitimMetni(t);
    expect(m.metin).toContain(t.title);
    expect(m.metin).toContain(`${t.questions.length} soru, ${t.results.length} farklı sonuç`);
    expect(m.metin).toContain(`sosyaleglence.com/testler/${t.slug}`);
  });

  it("sonuç karuseli tüm sonuç tiplerini sayar", () => {
    const t = tests[0];
    const m = sonucKaruseliMetni(t);
    expect(m.metin).toContain("sen hangisisin?");
    for (const r of t.results) expect(m.metin).toContain(r.name);
    expect(m.metin).not.toMatch(/\?: sen hangisisin/);
  });

  it("tüm testlerde hashtag kuralları ve uzunluk sınırı", () => {
    for (const t of tests) {
      etiketKurallari(testTanitimMetni(t));
      etiketKurallari(sonucKaruseliMetni(t));
    }
  });

  it("çok uzun başlıktan etiket üretilmez", () => {
    const uzun = tests.find((t) => (hashtagYap(t.title) ?? "").length > 24);
    expect(uzun).toBeDefined();
    expect(testTanitimMetni(uzun!).hashtagler).not.toContain(hashtagYap(uzun!.title));
    expect(testTanitimMetni(tests[0]).hashtagler).toContain(hashtagYap(tests[0].title));
  });
});
