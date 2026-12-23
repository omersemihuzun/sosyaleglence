/**
 * /reklam sayfasındaki sponsorluk paketleri ve başlangıç fiyatları. Fiyatlar aylık, TL ve KDV hariçtir; kesin
 * teklif kapsama (kaç sayfa, kaç ay) göre yazışarak verilir. Fiyat değişince yalnızca bu dosya güncellenir.
 * `id` başvuru formunda ve kuyrukta saklanan değerdir: yayına girdikten sonra değiştirilmemeli.
 */
type ReklamPaketi = {
  id: string;
  ad: string;
  emoji: string;
  /** Aylık başlangıç fiyatı (TL, KDV hariç) */
  fiyat: number;
  ozet: string;
  kapsam: readonly string[];
};

export const reklamPaketleri = [
  {
    id: "hediye-rehberi",
    ad: "Hediye rehberinde öne çıkan ürün",
    emoji: "🎁",
    fiyat: 1500,
    ozet: 'Ürünün, konusuna uyan bir hediye rehberinin üst kısmında "Sponsorlu" etiketli bir kartla yer alır.',
    kapsam: [
      "Seçtiğin bir hediye rehberinde 1 ay",
      "Marka adı, kısa açıklama ve ürün bağlantısı",
      'Bağlantı rel="sponsored" ile işaretlenir',
    ],
  },
  {
    id: "test-sponsorlugu",
    ad: "Test sponsorluğu",
    emoji: "🧪",
    fiyat: 2500,
    ozet: 'Seçtiğin testin başlığının altında "Bu test X katkısıyla sunuluyor" satırı ve marka bağlantısı yer alır.',
    kapsam: [
      "Bir testte 1 ay",
      "Soru ve sonuçlar değişmez; yalnızca katkı satırı eklenir",
      "Konusu markanla uyumlu bir test seçmene yardımcı oluruz",
    ],
  },
  {
    id: "bulten",
    ad: "Bülten sponsorluğu",
    emoji: "✉️",
    fiyat: 1000,
    ozet: 'Ay boyunca gönderilen e-posta bültenlerinde "Sponsorlu" başlıklı kısa bir tanıtım bölümü.',
    kapsam: [
      "Bir ay boyunca her bülten sayısında yer",
      "Başlık, 2–3 cümlelik metin ve bağlantı",
      "Bülten yeni; güncel abone sayısını talep üzerine paylaşırız",
    ],
  },
  {
    id: "ozel-icerik",
    ad: "Özel test ya da eleme oyunu",
    emoji: "🏆",
    fiyat: 6000,
    ozet: "Markanın dünyasına uygun, birlikte kurguladığımız özel bir test ya da eleme oyunu (markalı içerik).",
    kapsam: [
      "Kurgu, yazım ve tasarım bizden; son onay senden",
      'İçerik baştan sona "Sponsorlu" olarak işaretlenir',
      "Hazırlık ücrete dahil; en az 2 aylık anlaşma",
    ],
  },
] as const satisfies readonly ReklamPaketi[];

export type ReklamPaketId = (typeof reklamPaketleri)[number]["id"];

/** "1500" -> "1.500 TL" */
export function tlFiyat(n: number): string {
  return `${n.toLocaleString("tr-TR")} TL`;
}
