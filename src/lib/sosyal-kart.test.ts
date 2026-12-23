import { describe, expect, it } from "vitest";
import { polls } from "@/content/polls";
import { tests } from "@/content/tests";
import { gununSorusuIndeksi, istanbulGunu } from "./gunun-sorusu";
import {
  gorselBicimiMi,
  gunCoz,
  gunEtiketi,
  gununAnketi,
  gununSorusuGorseli,
  gunYaz,
  sonucKartlari,
  tanitimKartlari,
} from "./sosyal-kart";

describe("gunCoz / gunYaz", () => {
  it("İstanbul gün numarasıyla aynı sayım", () => {
    // 2026-12-23 İstanbul 00:00 = 2026-12-22T21:00Z
    expect(gunCoz("2026-12-23")).toBe(istanbulGunu(Date.parse("2026-12-22T21:00:00Z")));
    expect(gunCoz("2026-12-23")).toBe(istanbulGunu(Date.parse("2026-12-23T20:59:59Z")));
  });

  it("gidiş-dönüş", () => {
    for (const s of ["2024-01-01", "2026-02-28", "2028-02-29", "2099-12-31"]) expect(gunYaz(gunCoz(s)!)).toBe(s);
  });

  it("geçersiz biçim, takvimde olmayan gün ve aralık dışı yıl null", () => {
    for (const s of [
      null,
      "",
      "2026-1-5",
      "2026-12-23T00:00",
      " 2026-12-23",
      "2026-02-30",
      "2027-02-29",
      "2026-13-01",
      "2026-00-10",
      "1999-01-01",
      "2200-01-01",
      "abcd-ef-gh",
    ])
      expect(gunCoz(s)).toBeNull();
  });

  it("gün etiketi Türkçe", () => {
    expect(gunEtiketi(gunCoz("2026-12-23")!)).toBe("23 Aralık Çarşamba");
    expect(gunEtiketi(gunCoz("2027-01-01")!)).toBe("1 Ocak Cuma");
  });
});

describe("gununAnketi", () => {
  it("sitedeki günün sorusuyla aynı eşleme", () => {
    const gun = gunCoz("2026-12-23")!;
    expect(gununAnketi(polls, gun)).toBe(polls[gununSorusuIndeksi(gun, polls.length)]);
  });

  it("görsel adresi ve dosya adı tarihi taşır", () => {
    expect(gununSorusuGorseli(gunCoz("2026-12-23")!, "story")).toEqual({
      yol: "/api/sosyal/gunun-sorusu/story?gun=2026-12-23",
      dosya: "gunun-sorusu-2026-12-23-story.png",
    });
  });

  it("biçim denetimi", () => {
    expect(gorselBicimiMi("gonderi")).toBe(true);
    expect(gorselBicimiMi("story")).toBe(true);
    expect(gorselBicimiMi("reels")).toBe(false);
  });
});

describe("karusel kartları", () => {
  it("tanıtım: kapak, ilk 3 soru, son kart", () => {
    for (const t of tests) {
      expect(tanitimKartlari(t)).toEqual(["kapak", "soru-1", "soru-2", "soru-3", "son"]);
    }
  });

  it("sonuçlar: kapak + her sonuç tipi; id'ler kapakla çakışmaz", () => {
    for (const t of tests) {
      const k = sonucKartlari(t);
      expect(k).toHaveLength(t.results.length + 1);
      expect(new Set(k).size).toBe(k.length);
    }
  });
});
