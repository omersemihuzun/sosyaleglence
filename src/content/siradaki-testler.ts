/**
 * "Sıradaki test hangisi olsun?" oylamasının adayları. Elle seçilir; oylar Redis'te `oy:siradaki` hash'inde
 * aday kimliğine göre sayılır. Bir aday yayına girince listeden çıkarılır (sayaç alanı raporda yetim kalır, zararsız).
 * Kimlikler mevcut test slug'larıyla çakışmamalı (bkz. siradaki-testler.test.ts).
 */
export type SiradakiAday = {
  id: string;
  baslik: string;
  aciklama: string;
  emoji: string;
};

export const siradakiAdaylar: SiradakiAday[] = [
  {
    id: "mesajlasma-tarzi",
    baslik: "Mesajlaşma tarzın ne anlatıyor?",
    aciklama: "Görüldü atmak, sesli mesaj, uzun paragraflar: yazışma alışkanlıkların ilişkine dair ne söylüyor?",
    emoji: "💬",
  },
  {
    id: "ilk-bulusma",
    baslik: "İlk buluşmada nasıl birisin?",
    aciklama: "Mekân seçiminden hesabın ödenmesine, ilk buluşmadaki hâllerin hangi tipe uyuyor?",
    emoji: "☕",
  },
  {
    id: "uzak-mesafe",
    baslik: "Uzak mesafe ilişkisine dayanır mısın?",
    aciklama: "Farklı şehirler, görüntülü aramalar ve özlem: mesafe senin için engel mi, ayrıntı mı?",
    emoji: "✈️",
  },
  {
    id: "para-ve-iliski",
    baslik: "İlişkide para konusunda nasılsın?",
    aciklama: "Hesabı bölmek, ortak birikim, sürpriz harcamalar: parayla ilgili tutumun ilişkini nasıl etkiliyor?",
    emoji: "💸",
  },
  {
    id: "ayrilik-sonrasi",
    baslik: "Ayrılıktan sonra nasıl toparlanırsın?",
    aciklama: "Spor salonu, arkadaş ortamı, hüzünlü şarkılar ya da hemen yeni biri: senin iyileşme yolun hangisi?",
    emoji: "🌱",
  },
  {
    id: "dizi-ciftleri",
    baslik: "Hangi dizi çiftine benziyorsunuz?",
    aciklama: "Atışmalı mı, sakin mi, imkânsız aşk mı? İlişkinizin enerjisi hangi ekran çiftine yakın?",
    emoji: "📺",
  },
  {
    id: "evlilik-hazirligi",
    baslik: "Evlilik konusunda nerede duruyorsun?",
    aciklama: "Ev düzeni, aileler, ortak kararlar: hayatını biriyle birleştirmeye ne kadar hazırsın?",
    emoji: "💍",
  },
  {
    id: "gece-kusu-sabahci",
    baslik: "Gece kuşu musun, sabahçı mı?",
    aciklama: "Enerjinin en yüksek olduğu saatler, uyku düzenin ve hafta sonu planların seni nasıl bir insan yapıyor?",
    emoji: "🦉",
  },
];
