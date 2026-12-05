/**
 * Çerez tercihinin saklama biçimi (tarayıcı localStorage, anahtar "cerez-onayi").
 *
 * İki kategori var: "analitik" (Google Analytics) ve "reklam" (Google AdSense). Her kategori için
 * true (onay), false (red) ya da hiç karar verilmemiş olabilir. Karar verilmemiş bir kategori
 * onaysız sayılır: o kategoriye ait hiçbir script yüklenmez.
 *
 * Geriye uyumluluk: ilk sürüm yalnızca "kabul" ya da "red" metnini saklıyordu ve o zaman sadece
 * analitik vardı. Bu yüzden "kabul" → analitik onaylı, "red" → analitik reddedilmiş okunur; reklam
 * için karar verilmemiş sayılır (reklam açıldığında ziyaretçiye ayrıca sorulur).
 */

export type Kategori = "analitik" | "reklam";

export type Tercih = Partial<Record<Kategori, boolean>>;

export const TERCIH_ANAHTARI = "cerez-onayi";

export function tercihCoz(ham: string | null): Tercih | null {
  if (ham === null) return null;
  if (ham === "kabul") return { analitik: true };
  if (ham === "red") return { analitik: false };
  try {
    const v: unknown = JSON.parse(ham);
    if (!v || typeof v !== "object" || Array.isArray(v)) return null;
    const t: Tercih = {};
    for (const k of ["analitik", "reklam"] as const) {
      const d = (v as Record<string, unknown>)[k];
      if (typeof d === "boolean") t[k] = d;
    }
    return t;
  } catch {
    return null;
  }
}

/** Yeni biçim: sadece boolean alanlar, sürüm numarasıyla */
export function tercihYaz(t: Tercih): string {
  return JSON.stringify({ v: 2, ...t });
}

/** Sitede açık olan kategorilerden en az biri için karar yoksa çerez penceresi gösterilir */
export function soruGerekli(t: Tercih | null, acikKategoriler: Kategori[]): boolean {
  return acikKategoriler.some((k) => typeof t?.[k] !== "boolean");
}

/** Google Consent Mode v2 sinyalleri. Karar verilmemiş kategori "denied" olur. */
export function consentSinyalleri(t: Tercih | null) {
  const analitik = t?.analitik === true ? "granted" : "denied";
  const reklam = t?.reklam === true ? "granted" : "denied";
  return {
    analytics_storage: analitik,
    ad_storage: reklam,
    ad_user_data: reklam,
    ad_personalization: reklam,
  } as const;
}
