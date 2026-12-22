import { describe, expect, it } from "vitest";
import { siradakiAdaylar } from "@/content/siradaki-testler";
import { tests } from "@/content/tests";
import { ID } from "@/lib/server/redis";
import { baglantiVar, oneriDogrula, temizMetin } from "./oneri";

describe("temizMetin", () => {
  it("görünmez ve yön değiştiren karakterleri, <> işaretlerini atar; satır sonunu ve kesme işaretini korur", () => {
    expect(temizMetin("Ay\u202Eşe'nin\u200B <b>testi</b>\r\n\r\n\r\n\r\nikinci  satır ")).toBe(
      "Ayşe'nin btesti/b\n\nikinci satır",
    );
    expect(temizMetin(5)).toBe("");
  });
});

describe("baglantiVar", () => {
  it.each([
    "https://ornek.org",
    "bak www.site",
    "ornek.com'a gir",
    "t.me/kanal",
    "ｗｗｗ．ornek",
    "SITE.COM.TR",
    "javascript://x",
  ])("bağlantı: %s", (s) => expect(baglantiVar(s)).toBe(true));

  it.each(["Kahve mi çay mı, vb. sorular", "Dr. Ayşe'nin testi", "1.5 saat", "çok güzel olur. Mesela"])(
    "bağlantı değil: %s",
    (s) => expect(baglantiVar(s)).toBe(false),
  );
});

describe("oneriDogrula", () => {
  it("türü bilinmeyen ya da eksik öneriyi reddeder", () => {
    expect(oneriDogrula({ tur: "spam" })).toEqual({ ok: false, hatalar: { tur: expect.any(String) } });
    expect(oneriDogrula({})).toMatchObject({ ok: false });
  });

  it("test fikri: başlık zorunlu, açıklama isteğe bağlı; yalnızca ilgili alanlar kalır", () => {
    expect(
      oneriDogrula({ tur: "test", baslik: "  Hangi dizi karakterisin?  ", a: "x", rumuz: " Kedi<>Sever " }),
    ).toEqual({ ok: true, oneri: { tur: "test", baslik: "Hangi dizi karakterisin?", rumuz: "KediSever" } });
    expect(oneriDogrula({ tur: "test" })).toMatchObject({ ok: false, hatalar: { baslik: expect.any(String) } });
  });

  it("Bunu mu O mu: iki farklı seçenek zorunlu", () => {
    expect(oneriDogrula({ tur: "bmo", a: "Çay", b: "Kahve" })).toEqual({
      ok: true,
      oneri: { tur: "bmo", a: "Çay", b: "Kahve" },
    });
    expect(oneriDogrula({ tur: "bmo", a: "Çay", b: "ÇAY" })).toMatchObject({
      ok: false,
      hatalar: { b: expect.any(String) },
    });
    expect(oneriDogrula({ tur: "bmo", a: "Çay" })).toMatchObject({ ok: false, hatalar: { b: expect.any(String) } });
  });

  it("uzunluk sınırları ve bağlantı", () => {
    expect(oneriDogrula({ tur: "genel", metin: "kısa" })).toMatchObject({
      ok: false,
      hatalar: { metin: expect.any(String) },
    });
    expect(oneriDogrula({ tur: "genel", metin: "a".repeat(501) })).toMatchObject({ ok: false });
    expect(oneriDogrula({ tur: "genel", metin: "Şuna bakın: https://ornek.org lütfen" })).toMatchObject({
      ok: false,
      hatalar: { metin: expect.stringContaining("Bağlantı") },
    });
    expect(oneriDogrula({ tur: "genel", metin: "Gece modu da olsa çok güzel olur.", rumuz: "site.com" })).toMatchObject(
      {
        ok: false,
        hatalar: { rumuz: expect.any(String) },
      },
    );
  });
});

describe("sıradaki test adayları", () => {
  it("6–8 aday, kimlikler benzersiz, geçerli ve mevcut test slug'larıyla çakışmıyor", () => {
    expect(siradakiAdaylar.length).toBeGreaterThanOrEqual(6);
    expect(siradakiAdaylar.length).toBeLessThanOrEqual(8);
    const ids = siradakiAdaylar.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    const sluglar = new Set(tests.map((t) => t.slug));
    for (const id of ids) {
      expect(id).toMatch(ID);
      expect(sluglar.has(id)).toBe(false);
    }
  });
});
