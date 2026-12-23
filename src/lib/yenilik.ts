/**
 * "Yeni" rozeti ve tarih bloğu için saf yardımcılar. Rozet "bugün"e göre değil, içeriğin kendi tarihlerine göre
 * verilir: statik sayfalar build anında çizildiği için saat bağımlı bir kural önbellekte bayatlar ve
 * hydration'da sunucu/tarayıcı farkı doğurur. Aynı içerik her zaman aynı rozetleri verir.
 */

/** Liste rozetinde "yeni" sayılan öğe sayısı. */
export const YENI_ADET = 4;

const ISO_GUN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Tarihe göre en yeni `adet` öğe, en yeniden eskiye. Tarihi olmayan öğe hiç seçilmez.
 * Aynı gün eklenenlerde listede sonra gelen daha yeni sayılır (içerik listelere sona eklenir); sonuç deterministiktir.
 */
export function enYeniler<T>(ogeler: readonly T[], tarih: (o: T) => string | undefined, adet = YENI_ADET): T[] {
  return ogeler
    .map((o, i) => ({ o, i, t: tarih(o) }))
    .filter((x): x is { o: T; i: number; t: string } => typeof x.t === "string" && ISO_GUN.test(x.t))
    .sort((a, b) => (a.t === b.t ? b.i - a.i : a.t < b.t ? 1 : -1))
    .slice(0, Math.max(0, adet))
    .map((x) => x.o);
}

const AYLAR = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];
const AYLAR_UZUN = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
];

/**
 * "2026-12-22" → { gun: 22, ay: "Ara", ayUzun: "Aralık", yil: 2026 }. Intl'e dayanmaz: sunucu ve tarayıcıda aynı
 * metni üretir. Geçersiz tarihte null.
 */
export function tarihParcalari(iso: string): { gun: number; ay: string; ayUzun: string; yil: number } | null {
  if (!ISO_GUN.test(iso)) return null;
  const [yil, ay, gun] = iso.split("-").map(Number);
  if (ay < 1 || ay > 12 || gun < 1 || gun > 31) return null;
  return { gun, ay: AYLAR[ay - 1], ayUzun: AYLAR_UZUN[ay - 1], yil };
}
