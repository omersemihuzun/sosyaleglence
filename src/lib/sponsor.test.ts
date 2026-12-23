import { describe, expect, it } from "vitest";
import { guides } from "@/content/gifts/guides";
import { sponsorlar } from "@/content/sponsorlar";
import { tests } from "@/content/tests";
import { gunEkle, istanbulBugun, type Sponsor, sponsorBul, sponsorSorunlari, sureKontrolu } from "./sponsor";

const kayit = (o: Partial<Sponsor> = {}): Sponsor => ({
  yer: "test",
  hedef: "sevgi-dili-testi",
  marka: "Örnek",
  metin: "Kısa tanıtım.",
  baglanti: "https://ornek.com.tr/",
  baslangic: "2027-01-01",
  bitis: "2027-01-31",
  ...o,
});

describe("sponsorBul", () => {
  it("boş listede ve eşleşmeyen yer/hedefte undefined", () => {
    expect(sponsorBul([], "test", "sevgi-dili-testi")).toBeUndefined();
    const l = [kayit()];
    expect(sponsorBul(l, "hediye-rehberi", "sevgi-dili-testi")).toBeUndefined();
    expect(sponsorBul(l, "test", "kiskanclik-testi")).toBeUndefined();
    expect(sponsorBul(l, "test", "sevgi-dili-testi")).toBe(l[0]);
  });
});

describe("sureKontrolu", () => {
  const bitti = kayit({ marka: "A", bitis: "2027-01-10" });
  const yakinda = kayit({ marka: "B", bitis: "2027-01-15" });
  const devam = kayit({ marka: "C", bitis: "2027-03-01" });
  const baslamadi = kayit({ marka: "D", baslangic: "2027-02-01", bitis: "2027-03-01" });

  it("bitmiş, 7 gün içinde bitecek ve başlamamış kayıtları ayırır; süren kayıt sessiz", () => {
    const sonuc = sureKontrolu([bitti, yakinda, devam, baslamadi], "2027-01-11");
    expect(sonuc.map((d) => [d.sponsor.marka, d.durum])).toEqual([
      ["A", "bitti"],
      ["B", "yakinda"],
      ["D", "baslamadi"],
    ]);
  });

  it("bitiş günü dahil: bitiş günü 'yakinda', ertesi gün 'bitti'", () => {
    expect(sureKontrolu([bitti], "2027-01-10")[0].durum).toBe("yakinda");
    expect(sureKontrolu([bitti], "2027-01-11")[0].durum).toBe("bitti");
  });

  it("boş listede boş", () => expect(sureKontrolu([], "2027-01-01")).toEqual([]));
});

describe("tarih yardımcıları", () => {
  it("gunEkle ay ve yıl sınırını aşar", () => {
    expect(gunEkle("2026-12-30", 3)).toBe("2027-01-02");
    expect(gunEkle("2028-02-28", 1)).toBe("2028-02-29");
  });
  it("istanbulBugun İstanbul saatini kullanır (UTC+3)", () => {
    expect(istanbulBugun(new Date("2026-12-31T22:30:00Z"))).toBe("2027-01-01");
    expect(istanbulBugun(new Date("2026-12-31T20:30:00Z"))).toBe("2026-12-31");
  });
});

describe("sponsorSorunlari", () => {
  it("geçerli kayıtta sorun yok", () => expect(sponsorSorunlari(kayit())).toEqual([]));
  it("http bağlantı, ters tarih ve hatalı biçim yakalanır", () => {
    expect(sponsorSorunlari(kayit({ baglanti: "http://ornek.com" }))).toEqual(["bağlantı https olmalı"]);
    expect(sponsorSorunlari(kayit({ bitis: "2026-12-01" }))).toEqual(["bitiş başlangıçtan önce"]);
    expect(sponsorSorunlari(kayit({ baslangic: "1.1.2027", hedef: "Sevgi Dili" }))).toHaveLength(2);
  });
});

describe("src/content/sponsorlar.ts", () => {
  it("her kayıt geçerli ve var olan bir teste ya da hediye rehberine bağlı", () => {
    for (const s of sponsorlar) {
      expect(sponsorSorunlari(s), s.marka).toEqual([]);
      const hedefler = s.yer === "test" ? tests.map((t) => t.slug) : guides.map((g) => g.slug);
      expect(hedefler, `${s.marka}: ${s.hedef}`).toContain(s.hedef);
    }
  });
});
