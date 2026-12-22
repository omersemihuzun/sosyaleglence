import { describe, expect, it } from "vitest";
import { polls } from "@/content/polls";
import {
  GUNUN_SORUSU_DESC,
  GUNUN_SORUSU_TITLE,
  gecerliSeri,
  gununSorusuIndeksi,
  istanbulGunu,
  karisikSira,
  seriGuncelle,
  seriOku,
  sureYaz,
  yeniSoruyaKalanMs,
} from "./gunun-sorusu";

const utc = (s: string) => Date.parse(s);

describe("istanbulGunu", () => {
  it("gün İstanbul gece yarısında (UTC 21:00) döner", () => {
    const once = istanbulGunu(utc("2026-12-22T20:59:59.999Z")); // İstanbul 23:59:59
    const sonra = istanbulGunu(utc("2026-12-22T21:00:00.000Z")); // İstanbul 00:00
    expect(sonra).toBe(once + 1);
  });

  it("UTC gece yarısı İstanbul'da gün ortasıdır, gün değişmez", () => {
    expect(istanbulGunu(utc("2026-12-22T23:59:00Z"))).toBe(istanbulGunu(utc("2026-12-23T00:01:00Z")));
  });

  it("yaz aylarında da aynı kaydırma (yaz saati yok)", () => {
    const once = istanbulGunu(utc("2026-07-15T20:59:59Z"));
    expect(istanbulGunu(utc("2026-07-15T21:00:00Z"))).toBe(once + 1);
  });

  it("İstanbul 1970-01-01 = 0", () => {
    expect(istanbulGunu(utc("1969-12-31T21:00:00Z"))).toBe(0);
    expect(istanbulGunu(utc("1969-12-31T20:59:59Z"))).toBe(-1);
  });
});

describe("yeniSoruyaKalanMs ve sureYaz", () => {
  it("İstanbul 23:00'te bir saat kalır", () => {
    expect(yeniSoruyaKalanMs(utc("2026-12-22T20:00:00Z"))).toBe(3_600_000);
  });
  it("tam gece yarısında tam bir gün kalır", () => {
    expect(yeniSoruyaKalanMs(utc("2026-12-22T21:00:00Z"))).toBe(86_400_000);
  });
  it("biçim SS:DD:ss", () => {
    expect(sureYaz(3_600_000 + 2 * 60_000 + 3_500)).toBe("01:02:03");
    expect(sureYaz(-5)).toBe("00:00:00");
  });
});

describe("gununSorusuIndeksi", () => {
  it("karışık sıra bir permütasyondur ve sabittir", () => {
    const sira = karisikSira(40);
    expect([...sira].sort((a, b) => a - b)).toEqual(Array.from({ length: 40 }, (_, i) => i));
    expect(karisikSira(40)).toEqual(sira);
  });

  it("N ardışık günde her soru tam bir kez gelir", () => {
    const n = polls.length;
    const gelen = new Set(Array.from({ length: n }, (_, i) => gununSorusuIndeksi(20_000 + i, n)));
    expect(gelen.size).toBe(n);
  });

  it("ardışık iki gün aynı soru gelmez, negatif gün de geçerli indeks verir", () => {
    const n = polls.length;
    for (let g = -50; g < 200; g++) {
      const i = gununSorusuIndeksi(g, n);
      expect(i).toBeGreaterThanOrEqual(0);
      expect(i).toBeLessThan(n);
      expect(gununSorusuIndeksi(g + 1, n)).not.toBe(i);
    }
  });

  it("boş listede hata verir", () => {
    expect(() => gununSorusuIndeksi(1, 0)).toThrow();
  });
});

describe("seri", () => {
  it("ilk katılım 1", () => {
    expect(seriGuncelle(null, 100)).toEqual({ gun: 100, uzunluk: 1 });
  });
  it("dün katıldıysa +1", () => {
    expect(seriGuncelle({ gun: 99, uzunluk: 2 }, 100)).toEqual({ gun: 100, uzunluk: 3 });
  });
  it("aynı gün ikinci oy seriyi değiştirmez", () => {
    expect(seriGuncelle({ gun: 100, uzunluk: 3 }, 100)).toEqual({ gun: 100, uzunluk: 3 });
  });
  it("gün atlandıysa ya da kayıt gelecekteyse 1'e döner", () => {
    expect(seriGuncelle({ gun: 97, uzunluk: 5 }, 100)).toEqual({ gun: 100, uzunluk: 1 });
    expect(seriGuncelle({ gun: 105, uzunluk: 5 }, 100)).toEqual({ gun: 100, uzunluk: 1 });
  });
  it("geçerli seri: bugün ya da dün katılındıysa sürer", () => {
    expect(gecerliSeri({ gun: 100, uzunluk: 4 }, 100)).toBe(4);
    expect(gecerliSeri({ gun: 99, uzunluk: 4 }, 100)).toBe(4);
    expect(gecerliSeri({ gun: 98, uzunluk: 4 }, 100)).toBe(0);
    expect(gecerliSeri(null, 100)).toBe(0);
  });
  it("bozuk kayıt null okunur", () => {
    expect(seriOku(null)).toBeNull();
    expect(seriOku("{bozuk")).toBeNull();
    expect(seriOku('{"gun":1.5,"uzunluk":2}')).toBeNull();
    expect(seriOku('{"gun":10,"uzunluk":0}')).toBeNull();
    expect(seriOku('{"gun":10,"uzunluk":2}')).toEqual({ gun: 10, uzunluk: 2 });
  });
});

describe("SEO metinleri", () => {
  it("başlık site ekiyle 60, açıklama 70–160 sınırında", () => {
    expect(`${GUNUN_SORUSU_TITLE} | Sosyal Eğlence`.length).toBeLessThanOrEqual(60);
    expect(GUNUN_SORUSU_DESC.length).toBeGreaterThanOrEqual(70);
    expect(GUNUN_SORUSU_DESC.length).toBeLessThanOrEqual(160);
  });
});
