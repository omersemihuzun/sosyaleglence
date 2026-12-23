import type { Metadata } from "next";
import { GunlukKartlar } from "@/components/paylasim-kiti/gunluk-kartlar";
import { TestKiti, type KitTesti } from "@/components/paylasim-kiti/test-kiti";
import { polls } from "@/content/polls";
import { tests } from "@/content/tests";
import { sonucGorseli, sonucKartlari, tanitimGorseli, tanitimKartlari } from "@/lib/sosyal-kart";
import { sonucKaruseliMetni, testTanitimMetni } from "@/lib/sosyal-metin";
import { enYeniler } from "@/lib/yenilik";

export const metadata: Metadata = {
  title: "Paylaşım Kiti",
  description:
    "Instagram ve TikTok için hazır görseller: günün sorusu gönderi ve story kartları, test tanıtım ve sonuç karuselleri, açıklama metinleri.",
  alternates: { canonical: "/paylasim-kiti" },
  // İç araç: arama sonuçlarında görünmesin, sitemap'te yok
  robots: { index: false, follow: false },
};

const tanitimEtiketi = (kart: string) =>
  kart === "kapak" ? "Kapak" : kart === "son" ? "Sonucunu öğren" : `Soru ${kart.slice("soru-".length)}`;

/** Tarayıcıya yalnızca kart adresleri ve hazır metinler gider (soru/sonuç içerikleri değil). */
const kitTestleri: KitTesti[] = tests.map((t) => ({
  slug: t.slug,
  title: t.title,
  emoji: t.emoji,
  tanitim: {
    kartlar: tanitimKartlari(t).map((k) => ({ ...tanitimGorseli(t.slug, k), etiket: tanitimEtiketi(k) })),
    metin: testTanitimMetni(t),
  },
  sonuclar: {
    kartlar: sonucKartlari(t).map((k) => ({
      ...sonucGorseli(t.slug, k),
      etiket: k === "kapak" ? "Sen hangisisin?" : (t.results.find((r) => r.id === k)?.name ?? k),
    })),
    metin: sonucKaruseliMetni(t),
  },
}));

const enYeniTest = enYeniler(tests, (t) => t.eklendi, 1)[0] ?? tests[0];

const HAFTALIK_PLAN: { gun: string; ne: string; ipucu: string }[] = [
  {
    gun: "Pazartesi",
    ne: "Yeni test tanıtım karuseli (gönderi + TikTok fotoğraf modu)",
    ipucu: "Haftanın en yeni testi. Kapak ilk karede, “Sonucunu öğren” son karede.",
  },
  {
    gun: "Salı",
    ne: "Günün sorusu gönderisi",
    ipucu: "Yorum toplayan içerik: ilk saatte gelen yorumlara cevap ver, etkileşim artar.",
  },
  {
    gun: "Çarşamba",
    ne: "Eski bir testin tanıtım karuseli",
    ipucu: "En çok çözülen testlerden birini döndür; yeni takipçiler görmemiş olur.",
  },
  {
    gun: "Perşembe",
    ne: "Günün sorusu gönderisi",
    ipucu: "Önceki sorunun sonucunu story'de “siz böyle dediniz” diye paylaş.",
  },
  {
    gun: "Cuma",
    ne: "Sonuç profilleri karuseli (“Sen hangisisin?”)",
    ipucu: "Hafta sonu öncesi en çok kaydedilen ve arkadaşa gönderilen tür.",
  },
  {
    gun: "Cumartesi",
    ne: "Çift/ilişki testi tanıtımı",
    ipucu: "Çiftlerin birlikte vakit geçirdiği gün: “sevgilinle çöz” çağrısı ekle.",
  },
  {
    gun: "Pazar",
    ne: "Haftanın özeti: en çok yorum alan günün sorusunu yeniden paylaş",
    ipucu: "Yeni hafta için bir sonuç karuseli taslağı hazırla.",
  },
];

export default function PaylasimKitiPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 pt-10 sm:px-6 sm:pt-14">
      <h1 className="font-display text-5xl leading-[1] font-extrabold tracking-tight">Paylaşım kiti</h1>
      <p className="mt-4 max-w-2xl text-lg leading-relaxed text-plum-soft">
        Instagram ve TikTok için hazır görseller ve açıklama metinleri. Görseli indir, metni kopyala, paylaş. Hepsi
        sitedeki içerikten otomatik üretilir; aynı gün ve test için her zaman aynı görsel çıkar.
      </p>

      <section className="mt-12" aria-labelledby="plan">
        <h2 id="plan" className="font-display text-3xl font-bold">
          Haftalık paylaşım planı
        </h2>
        <p className="mt-2 text-plum-soft">
          Her gün: günün sorusu <strong>story</strong> (sabah). Akşam 20:00–22:00 arası ana gönderi. Bu haftanın yeni
          testi: <strong>{enYeniTest.title}</strong>.
        </p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {HAFTALIK_PLAN.map((p) => (
            <li key={p.gun} className="sticker rounded-2xl bg-white p-4">
              <p className="font-display text-lg font-bold">
                <span className="text-cherry">{p.gun}:</span> {p.ne}
              </p>
              <p className="mt-1 text-[15px] text-plum-soft">{p.ipucu}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-14" aria-labelledby="gunluk">
        <h2 id="gunluk" className="font-display text-3xl font-bold">
          Günün sorusu: bugün ve sonraki 7 gün
        </h2>
        <p className="mt-2 mb-6 text-plum-soft">
          Sorular sitedeki <strong>Günün sorusu</strong> ile aynı sırada gelir; story kartında üst ve alt 250 piksel
          Instagram arayüzü için boş bırakıldı.
        </p>
        <GunlukKartlar polls={polls} />
      </section>

      <section className="mt-14" aria-labelledby="testler">
        <h2 id="testler" className="font-display text-3xl font-bold">
          Test karuselleri
        </h2>
        <p className="mt-2 mb-6 text-plum-soft">
          Kartlar 1080×1350 (4:5). Instagram&apos;da sırayla karusel olarak, TikTok&apos;ta fotoğraf modunda yükle.
        </p>
        <TestKiti testler={kitTestleri} varsayilan={enYeniTest.slug} />
      </section>
    </div>
  );
}
