/**
 * Sosyal medya içerik kiti (Instagram/TikTok): tarih parametresi, günün sorusu eşlemesi ve karusel kart listeleri.
 * Saf fonksiyonlar; görsel uçları (src/app/api/sosyal/**) ve /paylasim-kiti sayfası aynı listeyi kullanır.
 */
import type { Poll } from "@/content/polls";
import { gununSorusuIndeksi } from "@/lib/gunun-sorusu";
import type { Test } from "@/lib/types";

const GUN_MS = 86_400_000;
const ISO_GUN = /^(\d{4})-(\d{2})-(\d{2})$/;
/** Kabul edilen yıl aralığı: saçma tarihlerle önbelleği şişirmeyi önler. */
const ILK_YIL = 2024;
const SON_YIL = 2100;

/** Görsel ölçüleri: Instagram dikey gönderi (4:5) ve story/reels (9:16). */
export const GORSEL_OLCU = {
  gonderi: { width: 1080, height: 1350 },
  story: { width: 1080, height: 1920 },
} as const;

type GorselBicimi = keyof typeof GORSEL_OLCU;

export function gorselBicimiMi(v: string): v is GorselBicimi {
  return v === "gonderi" || v === "story";
}

/**
 * "YYYY-MM-DD" → İstanbul gün numarası (istanbulGunu ile aynı sayım: 1970-01-01 = 0).
 * Biçim bozuksa, takvimde olmayan bir günse (2026-02-30) ya da yıl aralık dışındaysa null.
 */
export function gunCoz(raw: string | null): number | null {
  const m = raw ? ISO_GUN.exec(raw) : null;
  if (!m) return null;
  const [y, a, g] = [Number(m[1]), Number(m[2]), Number(m[3])];
  if (y < ILK_YIL || y > SON_YIL) return null;
  const ms = Date.UTC(y, a - 1, g);
  const d = new Date(ms);
  if (d.getUTCFullYear() !== y || d.getUTCMonth() !== a - 1 || d.getUTCDate() !== g) return null;
  return ms / GUN_MS;
}

/** Gün numarası → "YYYY-MM-DD" (gunCoz'un tersi). */
export function gunYaz(gun: number): string {
  return new Date(gun * GUN_MS).toISOString().slice(0, 10);
}

/** Gün numarası → "23 Aralık Çarşamba" (İstanbul takvimi; UTC ile biçimlenir, saat dilimine bağlı değil). */
export function gunEtiketi(gun: number): string {
  return new Date(gun * GUN_MS).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    weekday: "long",
    timeZone: "UTC",
  });
}

/** O günün sorusu: sitedeki /gunun-sorusu ile birebir aynı eşleme. */
export function gununAnketi(polls: readonly Poll[], gun: number): Poll {
  return polls[gununSorusuIndeksi(gun, polls.length)];
}

/** Tanıtım karuselinde gösterilen soru sayısı. */
export const TANITIM_SORU_SAYISI = 3;

/** Test tanıtım karuseli: kapak, ilk sorular, "Sonucunu öğren" kartı. */
export function tanitimKartlari(test: Test): string[] {
  const n = Math.min(TANITIM_SORU_SAYISI, test.questions.length);
  return ["kapak", ...Array.from({ length: n }, (_, i) => `soru-${i + 1}`), "son"];
}

/** Sonuç profilleri karuseli: "Sen hangisisin?" kapağı ve her sonuç tipi için bir kart (sonuç id'siyle). */
export function sonucKartlari(test: Test): string[] {
  return ["kapak", ...test.results.map((r) => r.id)];
}

export function gununSorusuGorseli(gun: number, bicim: GorselBicimi) {
  const tarih = gunYaz(gun);
  return { yol: `/api/sosyal/gunun-sorusu/${bicim}?gun=${tarih}`, dosya: `gunun-sorusu-${tarih}-${bicim}.png` };
}

export function tanitimGorseli(slug: string, kart: string) {
  return { yol: `/api/sosyal/tanitim/${slug}/${kart}`, dosya: `${slug}-tanitim-${kart}.png` };
}

export function sonucGorseli(slug: string, kart: string) {
  return { yol: `/api/sosyal/sonuclar/${slug}/${kart}`, dosya: `${slug}-sonuc-${kart}.png` };
}
