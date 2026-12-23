import type { Metadata } from "next";
import Link from "next/link";
import { ReklamFormu } from "@/components/reklam/reklam-formu";
import { articles } from "@/content/articles";
import { brackets } from "@/content/brackets";
import { ciftOyunlari } from "@/content/cift";
import { guides } from "@/content/gifts/guides";
import { ideas } from "@/content/gifts/ideas";
import { reklamPaketleri, tlFiyat } from "@/content/reklam-paketleri";
import { tests } from "@/content/tests";
import { breadcrumbJsonLd, toJsonLd } from "@/lib/jsonld";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Reklam ve Sponsorluk: Sitede Yer Al",
  description:
    "Sosyal Eğlence'de markanı tanıt: hediye rehberinde öne çıkan ürün, test ve bülten sponsorluğu, markalı test. Paketler, başlangıç fiyatları ve kurallar.",
  alternates: { canonical: "/reklam" },
};

const KABUL_EDILMEYEN = [
  "Kumar ve şans oyunları",
  "Bahis",
  "Kripto para ve yüksek riskli yatırım ürünleri",
  "Yetişkin içerik",
  "Sağlık iddiası taşıyan ürün ve hizmetler (tedavi, zayıflama, takviye vb.)",
];

export default function ReklamPage() {
  const soru = tests.reduce((n, t) => n + t.questions.length, 0);
  const rakamlar = [
    { deger: tests.length, ad: "kişilik ve ilişki testi", ek: `toplam ${soru} soru` },
    { deger: guides.length, ad: "hediye rehberi", ek: `${ideas.length} hediye fikri` },
    { deger: brackets.length, ad: "eleme oyunu" },
    { deger: ciftOyunlari.length, ad: "çift oyunu" },
    { deger: articles.length, ad: "rehber yazısı" },
  ];

  return (
    <article className="mx-auto max-w-3xl px-4 pt-10 sm:pt-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd([{ name: "Reklam", path: "/reklam" }])) }}
      />
      <h1 className="font-display text-[clamp(2.5rem,8vw,3.75rem)] leading-[1] font-extrabold tracking-tight text-balance">
        Sitede yer al
      </h1>
      <p className="mt-5 text-lg leading-relaxed text-plum-soft">
        Sosyal Eğlence; ilişki ve kişilik testleri, çift oyunları ve hediye rehberleri sunan Türkçe ve ücretsiz bir
        site. Ziyaretçilerimiz buraya sevdiklerine hediye aramak, sevgilisiyle birlikte test çözmek ya da arkadaşlarıyla
        oyun oynamak için geliyor. Markanı bu anlara doğal biçimde eşlik edecek şekilde tanıtabilirsin.
      </p>

      <section className="mt-12" aria-labelledby="kitle-baslik">
        <h2 id="kitle-baslik" className="font-display text-3xl font-bold">
          Sitede neler var?
        </h2>
        <dl className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {rakamlar.map((r) => (
            <div key={r.ad} className="flex flex-col-reverse rounded-2xl border-2 border-plum bg-white px-4 py-3">
              <dt className="text-sm font-semibold text-plum-soft">
                {r.ad}
                {r.ek && <span className="block font-normal">{r.ek}</span>}
              </dt>
              <dd className="font-display text-4xl font-extrabold">{r.deger}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-5 leading-relaxed">
          İçerikler Türkçe; konular ilişkiler, kişilik, çift aktiviteleri, yılbaşı ve Sevgililer Günü gibi hediye
          dönemleri. Üyelik yok; ziyaretçi verisi satmıyor, kişiye özel hedefleme yapmıyoruz. Güncel ziyaret
          istatistiklerini talep üzerine paylaşırız.
        </p>
      </section>

      <section className="mt-12" aria-labelledby="paket-baslik">
        <h2 id="paket-baslik" className="font-display text-3xl font-bold">
          Paketler ve başlangıç fiyatları
        </h2>
        <ul className="mt-5 grid gap-5 sm:grid-cols-2">
          {reklamPaketleri.map((p) => (
            <li key={p.id} className="sticker flex flex-col bg-white p-5">
              <span aria-hidden className="text-3xl">
                {p.emoji}
              </span>
              <h3 className="mt-2 font-display text-xl leading-snug font-bold">{p.ad}</h3>
              <p className="mt-2 font-display text-2xl font-extrabold text-cherry">
                {tlFiyat(p.fiyat)}
                <span className="text-base font-semibold text-plum-soft"> / ay, başlangıç</span>
              </p>
              <p className="mt-3 text-[15px] leading-relaxed">{p.ozet}</p>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-[15px] leading-relaxed text-plum-soft">
                {p.kapsam.map((k) => (
                  <li key={k}>{k}</li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-plum-soft">
          Fiyatlar başlangıç fiyatıdır, KDV hariçtir. Kesin teklifi seçtiğin sayfa ve süreye göre yazışarak veririz;
          birden fazla ay ya da paket için indirim yapabiliriz.
        </p>
      </section>

      <section className="mt-12" aria-labelledby="kural-baslik">
        <h2 id="kural-baslik" className="font-display text-3xl font-bold">
          Kurallarımız
        </h2>
        <ul className="mt-4 list-disc space-y-3 pl-5 text-[17px] leading-[1.7]">
          <li>
            Sponsorlu her içerik ve alan her zaman açıkça <strong>&quot;Sponsorlu&quot;</strong> etiketiyle işaretlenir;
            bağlantılar arama motorlarına da sponsorlu olarak bildirilir.
          </li>
          <li>
            Sıralama, öneri listesi ya da test sonucu satılmaz. Sponsorluk, bir testin sorularını, puanlamasını veya
            hangi sonucun çıkacağını değiştirmez; hediye rehberlerindeki diğer öneriler sponsora göre seçilmez.
          </li>
          <li>
            Editoryal bağımsızlığımız sürer: içeriği biz yazarız, son söz bizde kalır. Nasıl çalıştığımızı{" "}
            <Link href="/editoryal-ilkeler" className="font-semibold text-cherry underline">
              editoryal ilkelerimizde
            </Link>{" "}
            anlattık.
          </li>
          <li>Ziyaretçilerin kişisel verileri sponsorlarla paylaşılmaz.</li>
        </ul>
        <div className="mt-6 rounded-2xl border-2 border-plum bg-blush p-5">
          <h3 className="font-display text-xl font-bold">Kabul etmediğimiz kategoriler</h3>
          <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[16px] leading-relaxed">
            {KABUL_EDILMEYEN.map((k) => (
              <li key={k}>{k}</li>
            ))}
          </ul>
          <p className="mt-3 text-[15px] leading-relaxed">
            Bunların dışında da sitenin içeriğiyle ya da okurlarımızın çıkarıyla bağdaşmadığını düşündüğümüz başvuruları
            geri çevirebiliriz.
          </p>
        </div>
      </section>

      <section className="mt-12" aria-labelledby="basvuru-baslik">
        <h2 id="basvuru-baslik" className="font-display text-3xl font-bold">
          Başvuru formu
        </h2>
        <p className="mt-2 mb-5 text-plum-soft">
          Formu doldur, uygun alanı ve takvimi birlikte belirleyelim. İstersen doğrudan{" "}
          <a className="font-semibold text-cherry underline" href={`mailto:${site.email}`}>
            {site.email}
          </a>{" "}
          adresine de yazabilirsin.
        </p>
        <ReklamFormu />
      </section>
    </article>
  );
}
