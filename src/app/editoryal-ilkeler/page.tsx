import type { Metadata } from "next";
import Link from "next/link";
import { breadcrumbJsonLd, founder, toJsonLd } from "@/lib/jsonld";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Editoryal İlkeler",
  description:
    "Sosyal Eğlence'de testler, rehber yazıları ve hediye önerileri nasıl hazırlanıyor? Kaynak ve görsel politikası, düzeltmeler ve reklam bağımsızlığı.",
  alternates: { canonical: "/editoryal-ilkeler" },
};

const UPDATED = "23 Aralık 2026";

export default function EditorialPage() {
  return (
    <article className="mx-auto max-w-2xl px-4 pt-10 sm:pt-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: toJsonLd(breadcrumbJsonLd([{ name: "Editoryal ilkeler", path: "/editoryal-ilkeler" }])),
        }}
      />
      <h1 className="font-display text-5xl leading-[1] font-extrabold tracking-tight">Editoryal ilkeler</h1>
      <p className="mt-3 text-sm text-plum-soft">Son güncelleme: {UPDATED}</p>
      <p className="mt-5 text-lg leading-relaxed text-plum-soft">
        Eğlenceli içerik üretmek, özensiz içerik üretmek anlamına gelmiyor. Bu sayfada içeriklerimizi nasıl
        hazırladığımızı, nelere dikkat ettiğimizi ve hata gördüğünde ne yaptığımızı anlatıyoruz.
      </p>

      <div className="mt-8 space-y-8 text-[17px] leading-[1.7]">
        <section>
          <h2 className="font-display text-2xl font-bold">İçerikleri kim hazırlıyor?</h2>
          <p className="mt-2">
            Sitedeki testleri, rehber yazılarını ve hediye önerilerini sitenin kurucusu {founder.name} hazırlıyor ve
            yayına alıyor. Kim olduğumuzu ve sitenin nasıl çalıştığını{" "}
            <Link href="/hakkimizda" className="font-semibold text-cherry underline">
              Hakkımızda
            </Link>{" "}
            sayfasında bulabilirsin.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold">Testler</h2>
          <ul className="mt-3 list-disc space-y-3 pl-5">
            <li>
              Her test, ölçmek istediği birkaç boyut belirlenerek yazılır. Sorular günlük hayattan tanıdık durumlar
              üzerine kurulur; şıkların &quot;iyi&quot; ya da &quot;kötü&quot; cevap gibi görünmemesine dikkat edilir.
            </li>
            <li>
              Yayından önce her test otomatik bir kalite kontrolünden geçer: sonuçların birbirinden ayrışıp ayrışmadığı,
              rastgele cevaplarda tek bir sonucun baskın çıkıp çıkmadığı ve etkisiz soru ya da şık olup olmadığı
              ölçülür. Kontrolü geçemeyen test yayına girmez.
            </li>
            <li>
              Sonuç metinleri kimseyi etiketlemek ya da yargılamak için değil, üzerine düşünmek için yazılır. Testler
              eğlence ve farkındalık amaçlıdır; psikolojik teşhis değildir.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold">Rehber yazıları</h2>
          <ul className="mt-3 list-disc space-y-3 pl-5">
            <li>
              Rehberler; bağlanma stilleri, sevgi dilleri, sınır koymak gibi ilişki psikolojisinde yaygın olarak
              konuşulan kavramları genel okur için sade bir dille anlatır.
            </li>
            <li>
              Var olmayan araştırmalara, uydurma istatistiklere ya da doğrulanamayan alıntılara yer vermeyiz. Bir konuda
              kesin bilgi yoksa bunu açıkça söyleriz.
            </li>
            <li>
              Yazılar bilgilendirme amaçlıdır; tıbbi, psikolojik ya da hukuki tavsiye yerine geçmez. Şiddet, istismar ya
              da ciddi ruhsal sıkıntı gibi durumlarda bir uzmana başvurmanı öneririz.
            </li>
            <li>Her yazının başında son güncelleme tarihi yer alır; içerik değiştiğinde bu tarih de yenilenir.</li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold">Burç içerikleri</h2>
          <p className="mt-2">
            Burç yorumları ve burç uyumları eğlence amaçlıdır. Astrolojinin bilimsel bir dayanağı olmadığını biliyoruz
            ve bu içerikleri bir karar aracı olarak sunmuyoruz.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold">Hediye önerileri</h2>
          <p className="mt-2">
            Hediye fikirleri kişiye, ilgi alanına ve bütçeye göre seçilir. Ürün, fiyat ya da stok bilgisi uydurmayız:
            bağlantılar belirli bir ürüne değil, mağazaların ilgili arama sonuçlarına gider. Fiyatlar mağazaya ve zamana
            göre değişebilir.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold">Görseller ve kaynaklar</h2>
          <p className="mt-2">
            Eleme oyunlarındaki fotoğrafların tamamı Creative Commons ya da kamu malı lisanslıdır ve Wikimedia Commons
            gibi açık arşivlerden alınır. Her fotoğrafın sahibi, kaynağı ve lisansı{" "}
            <Link href="/gorsel-kaynaklari" className="font-semibold text-cherry underline">
              görsel kaynakları
            </Link>{" "}
            sayfasında listelenir. Paylaşım kartları gibi diğer görseller sitede kendi tasarımımızla üretilir. Başkasına
            ait bir içeriği izinsiz kullanmayız; bir eserin sahibiysen ve atıfta hata görüyorsan bize yaz, düzeltir ya
            da kaldırırız.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold">Reklam ve iş birliklerinden bağımsızlık</h2>
          <ul className="mt-3 list-disc space-y-3 pl-5">
            <li>
              Sitede reklam gösterebilir ve hediye sayfalarındaki mağaza bağlantılarından komisyon alabiliriz. Bunu
              ilgili sayfalarda açıkça belirtiriz.
            </li>
            <li>
              Reklam verenler ve mağazalar içeriklerimiz üzerinde söz sahibi değildir. Hediye önerileri komisyon oranına
              göre seçilmez, test sonuçları hiçbir ürüne yönlendirmek için yazılmaz.
            </li>
            <li>
              Sponsorlu içerik ve alanları (ör. hediye rehberinde öne çıkan ürün, test sponsorluğu) her zaman açıkça
              &quot;Sponsorlu&quot; olarak işaretleriz; bağlantıları da sponsorlu olarak etiketlenir. Sponsorlar test
              sonuçlarını, puanlamayı ya da önerilerin sırasını satın alamaz.
            </li>
            <li>
              Sponsorluk paketleri, fiyatlar ve kabul etmediğimiz kategoriler{" "}
              <Link href="/reklam" className="font-semibold text-cherry underline">
                reklam sayfasında
              </Link>{" "}
              açıkça yazılı.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold">Düzeltme politikası</h2>
          <p className="mt-2">
            Bir yazım hatası, yanlış bilgi, çalışmayan bir bağlantı ya da yanlış hesaplanan bir sonuç gördüysen{" "}
            <a className="font-semibold text-cherry underline" href={`mailto:${site.email}`}>
              {site.email}
            </a>{" "}
            adresine yazabilirsin. Mümkünse sayfanın adresini ve neyin hatalı olduğunu ekle. Bildirimleri inceler, haklı
            bulduğumuz hataları en kısa sürede düzeltiriz. Rehber yazılarında içeriği değiştiren düzeltmelerden sonra
            güncelleme tarihini yenileriz.
          </p>
        </section>

        <p>
          <Link href="/" className="font-display font-bold text-cherry hover:underline">
            Ana sayfaya dön
          </Link>
        </p>
      </div>
    </article>
  );
}
