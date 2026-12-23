import type { Sponsor } from "@/lib/sponsor";

/**
 * Yayındaki sponsorlu alanlar. Liste boşken sitede hiçbir sponsorlu alan çizilmez.
 *
 * Gösterim tarihe bağlı DEĞİLDİR (sayfalar statik üretilir; istek anında tarih okumak önbelleği ve hydration'ı
 * bozardı): listede olan gösterilir. Süresi dolan kaydı `npm run reklam -- --kontrol` bildirir; elle silinir.
 *
 * Örnek kayıt:
 *   {
 *     yer: "test",                      // "hediye-rehberi" | "test"
 *     hedef: "sevgi-dili-testi",        // rehberin ya da testin slug'ı
 *     marka: "Örnek Marka",
 *     metin: "Çiftler için el yapımı hediye kutuları.",
 *     baglanti: "https://ornek.com.tr/",
 *     baslangic: "2027-01-01",
 *     bitis: "2027-01-31",
 *   },
 */
export const sponsorlar: readonly Sponsor[] = [];
