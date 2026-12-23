import { describe, expect, it } from "vitest";
import { reklamPaketleri, tlFiyat } from "@/content/reklam-paketleri";
import { basvuruDogrula, epostaDogrula, siteDogrula } from "./reklam-basvuru";

const gecerli = {
  marka: "Örnek Çiçekçilik",
  eposta: "iletisim@Ornek.COM.tr",
  paket: "test-sponsorlugu",
  mesaj: "Şubat ayında sevgi dili testine sponsor olmak istiyoruz.",
  onay: true,
};

describe("epostaDogrula", () => {
  it.each(["ad@marka.com", "ad.soyad+reklam@alt.marka.com.tr", "x@çiçek.com"])("geçerli: %s", (e) =>
    expect(epostaDogrula(e)).toBeDefined(),
  );
  it.each(["", "ad", "ad@marka", "ad@@marka.com", "a b@marka.com", "<a>@marka.com", "ad@marka.c", 5, null])(
    "geçersiz: %s",
    (e) => expect(epostaDogrula(e)).toBeUndefined(),
  );
  it("alan adını küçültür, yerel kısmı korur; 254 karakter sınırı", () => {
    expect(epostaDogrula("  Ad@Marka.COM ")).toBe("Ad@marka.com");
    expect(epostaDogrula(`${"a".repeat(60)}@${"b".repeat(190)}.com`)).toBeUndefined();
  });
});

describe("siteDogrula", () => {
  it("yalnızca https ve gerçek alan adı", () => {
    expect(siteDogrula("https://ornek.com.tr")).toBe("https://ornek.com.tr/");
    expect(siteDogrula("http://ornek.com")).toBeUndefined();
    expect(siteDogrula("javascript:alert(1)")).toBeUndefined();
    expect(siteDogrula("https://kullanici:parola@ornek.com")).toBeUndefined();
    expect(siteDogrula("https://localhost")).toBeUndefined();
    expect(siteDogrula("ornek.com")).toBeUndefined();
    expect(siteDogrula(`https://ornek.com/${"a".repeat(200)}`)).toBeUndefined();
  });
});

describe("basvuruDogrula", () => {
  it("geçerli başvuru; isteğe bağlı site yoksa kayda girmez", () => {
    const s = basvuruDogrula(gecerli);
    expect(s).toEqual({
      ok: true,
      basvuru: {
        marka: "Örnek Çiçekçilik",
        eposta: "iletisim@ornek.com.tr",
        paket: "test-sponsorlugu",
        mesaj: gecerli.mesaj,
      },
    });
    const site = basvuruDogrula({ ...gecerli, site: "https://ornek.com.tr/kampanya" });
    expect(site.ok && site.basvuru.site).toBe("https://ornek.com.tr/kampanya");
    expect(basvuruDogrula({ ...gecerli, site: "   " }).ok).toBe(true);
  });

  it("e-posta zorunlu; onay kutusu yalnızca true ile geçer", () => {
    const s = basvuruDogrula({ ...gecerli, eposta: "", onay: "true" });
    expect(s.ok).toBe(false);
    if (!s.ok) {
      expect(s.hatalar.eposta).toContain("e-posta");
      expect(s.hatalar.onay).toBeDefined();
    }
  });

  it("bilinmeyen paket, http site ve metinde bağlantı reddedilir", () => {
    const s = basvuruDogrula({
      ...gecerli,
      paket: "ana-sayfa",
      site: "http://ornek.com",
      mesaj: "Detaylar için ornek.com adresine bakın lütfen.",
    });
    expect(s.ok).toBe(false);
    if (!s.ok) expect(Object.keys(s.hatalar).sort()).toEqual(["mesaj", "paket", "site"]);
  });

  it("uzunluk sınırları ve HTML temizliği", () => {
    const s = basvuruDogrula({ ...gecerli, marka: "A", mesaj: "x".repeat(1001) });
    expect(s.ok).toBe(false);
    if (!s.ok) expect(Object.keys(s.hatalar).sort()).toEqual(["marka", "mesaj"]);
    const t = basvuruDogrula({ ...gecerli, marka: "<b>Marka</b>\u200B" });
    expect(t.ok && t.basvuru.marka).toBe("bMarka/b");
  });
});

describe("reklam paketleri", () => {
  it("kimlikler benzersiz, fiyatlar pozitif tam sayı", () => {
    const ids = reklamPaketleri.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of reklamPaketleri) expect(Number.isInteger(p.fiyat) && p.fiyat > 0).toBe(true);
    expect(tlFiyat(1500)).toBe("1.500 TL");
  });
});
