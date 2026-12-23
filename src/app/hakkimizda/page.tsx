import type { Metadata } from "next";
import Link from "next/link";
import { articles } from "@/content/articles";
import { brackets } from "@/content/brackets";
import { ciftOyunlari } from "@/content/cift";
import { tests } from "@/content/tests";
import { aboutPageJsonLd, breadcrumbJsonLd, founder, toJsonLd } from "@/lib/jsonld";
import { site } from "@/lib/site";

const DESCRIPTION =
  "Sosyal Eğlence'yi kim yapıyor, testler nasıl hazırlanıp puanlanıyor ve verilerin nasıl korunuyor? Sitenin amacı ve çalışma biçimi.";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description: DESCRIPTION,
  alternates: { canonical: "/hakkimizda" },
};

export default function AboutPage() {
  return (
    <article className="mx-auto max-w-2xl px-4 pt-10 sm:pt-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: toJsonLd([
            aboutPageJsonLd({ name: "Hakkımızda", description: DESCRIPTION, path: "/hakkimizda" }),
            breadcrumbJsonLd([{ name: "Hakkımızda", path: "/hakkimizda" }]),
          ]),
        }}
      />
      <h1 className="font-display text-5xl leading-[1] font-extrabold tracking-tight">Hakkımızda</h1>
      <p className="mt-5 text-lg leading-relaxed text-plum-soft">
        Sosyal Eğlence; ilişki ve kişilik testleri, çift oyunları ve hediye önerileri sunan, Türkçe ve ücretsiz bir
        site. Amacımız, birkaç dakikalık keyifli bir testle kendine ve ilişkilerine biraz farklı bir açıdan bakmanı
        sağlamak.
      </p>

      <div className="mt-8 space-y-8 text-[17px] leading-[1.7]">
        <section>
          <h2 className="font-display text-2xl font-bold">Sitede neler var?</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              <Link href="/testler" className="font-semibold text-cherry underline">
                {tests.length} kişilik ve ilişki testi
              </Link>
              : kıskançlıktan bağlanma stiline, sevgi dilinden arkadaş grubundaki rolüne kadar.
            </li>
            <li>
              <Link href="/rehber" className="font-semibold text-cherry underline">
                {articles.length} rehber yazısı
              </Link>
              : testlerde ölçtüğümüz kavramları sade bir dille anlatan yazılar.
            </li>
            <li>
              <Link href="/eleme" className="font-semibold text-cherry underline">
                {brackets.length} eleme oyunu
              </Link>{" "}
              ve{" "}
              <Link href="/cift-oyunlari" className="font-semibold text-cherry underline">
                {ciftOyunlari.length} çift oyunu
              </Link>
              : arkadaşlarınla ya da sevgilinle birlikte oynayabileceğin oyunlar.
            </li>
            <li>
              <Link href="/hediye" className="font-semibold text-cherry underline">
                Hediye bulucu
              </Link>
              : kime, hangi bütçeyle ve hangi ilgi alanına göre hediye alacağını seçerek fikir bulabilirsin.
            </li>
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold">Siteyi kim yapıyor?</h2>
          <p className="mt-2">
            Sosyal Eğlence&apos;yi {founder.name} kuruyor ve geliştiriyor. {founder.name} bir bilgisayar mühendisliği
            öğrencisi; sitenin tasarımını, yazılımını ve içeriklerini kendisi hazırlıyor. Site bağımsız bir kişisel
            proje olarak yürütülüyor; arkasında bir şirket ya da yayın grubu yok.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold">Testler nasıl hazırlanıyor?</h2>
          <p className="mt-2">
            Her test birkaç &quot;boyut&quot; üzerine kurulur. Örneğin bir ilişki testinde güven, iletişim ve
            bağımsızlık ayrı ayrı ölçülebilir. Soruların şıkları bu boyutlara farklı ağırlıklarla puan verir; tek bir
            şık genellikle birden fazla boyutu etkiler, çünkü gerçek hayattaki tepkilerimiz de karışıktır.
          </p>
          <p className="mt-3">
            Testi bitirdiğinde her boyuttaki puanın 0 ile 100 arasında hesaplanır. Ardından bu puanlar, her sonucun
            tipik puan profiliyle karşılaştırılır ve sana en yakın profil sonucun olur. Yani sonuç tek bir soruya
            verdiğin cevaba değil, bütün cevaplarının oluşturduğu tabloya dayanır. Sonuç sayfasında boyut puanlarını da
            görebilirsin.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold">Testler nasıl kontrol ediliyor?</h2>
          <p className="mt-2">
            Bir test yayına alınmadan önce otomatik bir kalite kontrolünden geçer. Bu kontrolde, her sonucun
            &quot;niyetiyle&quot; cevap veren ve rastgele cevap veren binlerce sanal katılımcı oluşturulur ve
            sonuçlarına bakılır:
          </p>
          <ul className="mt-3 list-disc space-y-2 pl-5">
            <li>
              Bir sonuca uygun cevaplar veren katılımcıların en az %75&apos;i gerçekten o sonucu almalı. Böylece
              sonuçlar birbirine karışmaz.
            </li>
            <li>
              Rastgele cevaplarda hiçbir sonuç %45&apos;ten sık çıkmamalı. Böylece herkese aynı sonucu veren bir test
              yayına girmez.
            </li>
            <li>
              Sonucu neredeyse hiç etkilemeyen sorular, kimsenin seçmediği şıklar ve diğerlerinden belirgin uzun
              (&quot;doğru cevap bu&quot; izlenimi veren) şıklar ayıklanır.
            </li>
          </ul>
          <p className="mt-3">
            Bu kontroller testlerin kendi içinde tutarlı çalışmasını sağlar; bilimsel olarak geçerlenmiş bir ölçek
            olduklarını göstermez. Soruların anlaşılır ve yansız olup olmadığı ayrıca elle gözden geçirilir.
          </p>
        </section>

        <section className="rounded-xl border-2 border-line bg-white px-5 py-4">
          <h2 className="font-display text-2xl font-bold">Önemli not</h2>
          <p className="mt-2">
            Testlerimiz eğlence ve kendini tanıma amaçlıdır; psikolojik teşhis değildir ve bir uzmanın değerlendirmesi
            yerine geçmez. İlişkinde ya da ruh sağlığında seni zorlayan bir durum varsa bir psikolog ya da psikolojik
            danışmanla görüşmeni öneririz.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold">Verilerin ne oluyor?</h2>
          <p className="mt-2">
            Üyelik yok; e-posta ya da telefon numarası istemiyoruz. Test cevapların tarayıcında hesaplanır ve kişiye
            bağlı olarak saklanmaz. Bizim tarafımızda yalnızca hangi sonucun kaç kez çıktığı gibi anonim sayaçlar
            tutulur; &quot;Bu sonucu alanların %20&apos;si&quot; gibi istatistikler bu sayaçlardan gelir. Çözdüğün
            testlerin listesi yalnızca kendi tarayıcında durur. Ayrıntılar{" "}
            <Link href="/gizlilik" className="font-semibold text-cherry underline">
              gizlilik sayfasında
            </Link>
            .
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold">Site nasıl ayakta duruyor?</h2>
          <p className="mt-2">
            Site ücretsizdir. Giderleri reklamlarla ve hediye sayfalarındaki mağaza bağlantılarından alabileceğimiz
            komisyonlarla karşılamayı hedefliyoruz. Bunlar içeriklerimizi ve test sonuçlarını etkilemez; nasıl
            çalıştığımızı{" "}
            <Link href="/editoryal-ilkeler" className="font-semibold text-cherry underline">
              editoryal ilkelerimizde
            </Link>{" "}
            anlattık.
          </p>
          <p className="mt-3">
            Markaların doğrudan sponsorluğuna da açığız: hediye rehberlerinde öne çıkan ürün, test ya da bülten
            sponsorluğu gibi alanlar her zaman &quot;Sponsorlu&quot; etiketiyle işaretlenir. Paketleri ve başlangıç
            fiyatlarını{" "}
            <Link href="/reklam" className="font-semibold text-cherry underline">
              reklam sayfasında
            </Link>{" "}
            bulabilirsin.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold">Bize ulaş</h2>
          <p className="mt-2">
            Öneri, hata bildirimi ya da iş birliği için{" "}
            <a className="font-semibold text-cherry underline" href={`mailto:${site.email}`}>
              {site.email}
            </a>{" "}
            adresine yazabilirsin. Diğer konular için{" "}
            <Link href="/iletisim" className="font-semibold text-cherry underline">
              iletişim sayfasına
            </Link>{" "}
            göz at.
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
