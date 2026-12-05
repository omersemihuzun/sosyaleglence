import { describe, expect, it } from "vitest";
import { consentSinyalleri, soruGerekli, tercihCoz, tercihYaz } from "./cerez-tercihi";

describe("çerez tercihi", () => {
  it("eski kayıtlar geriye uyumlu okunur: kabul/red yalnızca analitiği kapsar", () => {
    expect(tercihCoz("kabul")).toEqual({ analitik: true });
    expect(tercihCoz("red")).toEqual({ analitik: false });
    expect(tercihCoz(null)).toBeNull();
  });

  it("yeni biçim yazılıp aynen okunur; bozuk kayıt yok sayılır", () => {
    const t = { analitik: false, reklam: true };
    expect(tercihCoz(tercihYaz(t))).toEqual(t);
    expect(tercihCoz("{bozuk")).toBeNull();
    expect(tercihCoz("[true]")).toBeNull();
    expect(tercihCoz('{"analitik":"evet","reklam":true}')).toEqual({ reklam: true });
  });

  it("açık bir kategori için karar yoksa tekrar sorulur", () => {
    expect(soruGerekli(null, [])).toBe(false);
    expect(soruGerekli(null, ["analitik"])).toBe(true);
    expect(soruGerekli({ analitik: true }, ["analitik"])).toBe(false);
    // Eski "kabul" kaydı, reklam açılınca reklam için yeniden sorar
    expect(soruGerekli(tercihCoz("kabul"), ["analitik", "reklam"])).toBe(true);
    expect(soruGerekli({ analitik: false, reklam: false }, ["analitik", "reklam"])).toBe(false);
  });

  it("Consent Mode v2: karar yoksa her şey denied, reklam sinyalleri reklam onayına bağlı", () => {
    expect(consentSinyalleri(null)).toEqual({
      analytics_storage: "denied",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    expect(consentSinyalleri({ analitik: true })).toEqual({
      analytics_storage: "granted",
      ad_storage: "denied",
      ad_user_data: "denied",
      ad_personalization: "denied",
    });
    expect(consentSinyalleri({ analitik: false, reklam: true })).toEqual({
      analytics_storage: "denied",
      ad_storage: "granted",
      ad_user_data: "granted",
      ad_personalization: "granted",
    });
  });
});
