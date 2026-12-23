/**
 * "Sonuçlarım": test bitince tarayıcıya yazılan `sonuc:<slug>` kayıtlarını okunur bir listeye çevirir.
 * Kayıt biçimi: { result, s, at? }. `at` (çözüm zamanı) sonradan eklendi; eski kayıtlarda yoktur.
 * Saf fonksiyonlar: localStorage erişimi bileşende, doğrulama burada (birim testli).
 */
export const SONUC_ONEKI = "sonuc:";

/** Sayfaya sunucudan gelen hafif test özeti: soru metinleri tarayıcı paketine girmesin. */
export type KatalogTest = {
  slug: string;
  title: string;
  summary: string;
  emoji: string;
  color: string;
  questions: number;
  results: { id: string; name: string; emoji: string }[];
};

export type CozulenTest = {
  test: KatalogTest;
  result: KatalogTest["results"][number];
  href: string;
  /** Çözüm zamanı (ms); eski kayıtlarda null */
  at: number | null;
};

const SKOR = /^\d{1,3}(?:-\d{1,3}){0,15}$/;

/** localStorage'dan okunan [anahtar, değer] çiftlerinden geçerli test sonuçları, en yeni önce. */
export function sonuclariCoz(kayitlar: [string, string | null][], katalog: KatalogTest[]): CozulenTest[] {
  const bySlug = new Map(katalog.map((t) => [t.slug, t]));
  const out: CozulenTest[] = [];
  for (const [anahtar, deger] of kayitlar) {
    if (!anahtar.startsWith(SONUC_ONEKI) || !deger) continue;
    const test = bySlug.get(anahtar.slice(SONUC_ONEKI.length));
    if (!test) continue;
    let v: unknown;
    try {
      v = JSON.parse(deger);
    } catch {
      continue;
    }
    if (!v || typeof v !== "object") continue;
    const { result: id, s, at } = v as { result?: unknown; s?: unknown; at?: unknown };
    const result = test.results.find((r) => r.id === id);
    if (!result) continue;
    const skor = typeof s === "string" && SKOR.test(s) ? s : null;
    const zaman = typeof at === "number" && Number.isFinite(at) && at > 0 ? at : null;
    out.push({
      test,
      result,
      href: `/testler/${test.slug}/sonuc/${result.id}${skor ? `?s=${skor}` : ""}`,
      at: zaman,
    });
  }
  // Tarihi olanlar en yeniden eskiye, tarihsiz (eski) kayıtlar sonda
  return out.sort((a, b) => (b.at ?? 0) - (a.at ?? 0));
}

/** Henüz çözülmemiş testlerden ilk `adet` tanesi (katalog sırası korunur). */
export function onerileriSec(katalog: KatalogTest[], cozulen: CozulenTest[], adet = 3): KatalogTest[] {
  const cozuldu = new Set(cozulen.map((c) => c.test.slug));
  return katalog.filter((t) => !cozuldu.has(t.slug)).slice(0, adet);
}

/** Çözülen testlerin tüm testler içindeki yüzdesi (tam sayı, 0–100). Katalogda olmayan kayıt zaten elenmiştir. */
export function cozumYuzdesi(cozulen: number, toplam: number): number {
  if (toplam <= 0 || cozulen <= 0) return 0;
  return Math.min(100, Math.round((cozulen / toplam) * 100));
}
