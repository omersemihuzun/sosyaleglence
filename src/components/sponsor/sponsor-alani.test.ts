import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { sponsorlar } from "@/content/sponsorlar";
import type { Sponsor } from "@/lib/sponsor";
import { SponsorAlani } from "./sponsor-alani";

const kayit: Sponsor = {
  yer: "test",
  hedef: "sevgi-dili-testi",
  marka: "Örnek Marka",
  metin: "Çiftler için hediye kutuları.",
  baglanti: "https://ornek.com.tr/",
  baslangic: "2027-01-01",
  bitis: "2027-01-31",
};

describe("SponsorAlani", () => {
  it("liste boşken null döner", () => {
    expect(SponsorAlani({ yer: "test", hedef: "sevgi-dili-testi", liste: [] })).toBeNull();
    expect(SponsorAlani({ yer: "hediye-rehberi", hedef: "sevgiliye-yilbasi-hediyesi", liste: [] })).toBeNull();
  });

  it("varsayılan liste src/content/sponsorlar.ts: kaydı olmayan hedefte null", () => {
    const kayitsiz = "olmayan-bir-test";
    expect(sponsorlar.some((s) => s.hedef === kayitsiz)).toBe(false);
    expect(SponsorAlani({ yer: "test", hedef: kayitsiz })).toBeNull();
  });

  it("eşleşmeyen hedefte null", () => {
    expect(SponsorAlani({ yer: "test", hedef: "kiskanclik-testi", liste: [kayit] })).toBeNull();
    expect(SponsorAlani({ yer: "hediye-rehberi", hedef: "sevgi-dili-testi", liste: [kayit] })).toBeNull();
  });

  it("test satırı: Sponsorlu etiketi ve rel=sponsored bağlantı", () => {
    const html = renderToStaticMarkup(createElement(SponsorAlani, { yer: "test", hedef: kayit.hedef, liste: [kayit] }));
    expect(html).toContain("Sponsorlu");
    expect(html).toContain('rel="sponsored noopener"');
    expect(html).toContain('href="https://ornek.com.tr/"');
    expect(html).toContain("katkısıyla");
  });

  it("hediye rehberi kartı: Sponsorlu etiketi ve çıkartma stili", () => {
    const h = { ...kayit, yer: "hediye-rehberi" as const, hedef: "sevgiliye-yilbasi-hediyesi" };
    const html = renderToStaticMarkup(createElement(SponsorAlani, { yer: h.yer, hedef: h.hedef, liste: [h] }));
    expect(html).toContain("Sponsorlu");
    expect(html).toContain("sticker");
    expect(html).toContain('rel="sponsored noopener"');
  });
});
