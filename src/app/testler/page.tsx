import type { Metadata } from "next";
import Link from "next/link";
import { BolumBasligi } from "@/components/shared/kart-parcalari";
import { TestCard } from "@/components/tests/test-card";
import { TestFiltresi } from "@/components/tests/test-filtresi";
import { konular } from "@/content/konular";
import { tests } from "@/content/tests";
import { kategoriler, yeniTestler } from "@/lib/test-meta";
import type { Test } from "@/lib/types";

export const metadata: Metadata = {
  title: "İlişki ve Kişilik Testleri",
  description:
    "Kıskançlık, bağlanma stili, sevgi dili, toksik davranışlar ve daha fazlası. Gerçekçi senaryolarla hazırlanmış, detaylı sonuçlu ilişki ve kişilik testleri.",
  alternates: { canonical: "/testler" },
};

const TILTS = [-1.2, 0.8, -0.5, 1, -0.9, 0.6];

export default function TestsPage() {
  const secenekler = (Object.keys(kategoriler) as Test["category"][])
    .map((k) => ({ ...kategoriler[k], sayi: tests.filter((t) => t.category === k).length }))
    .filter((s) => s.sayi > 0);
  const yeniler = yeniTestler(tests);

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
      <h1 className="max-w-2xl font-display text-[clamp(2.5rem,8vw,3.75rem)] leading-[1] font-extrabold tracking-tight text-balance">
        Kendini tanı, sonra herkese göster.
      </h1>
      <p className="mt-5 max-w-xl text-lg leading-relaxed text-plum-soft">
        Her test gerçek hayattan senaryolarla ilerler ve tek bir puan yerine seni birkaç açıdan ölçer. Sonunda kendi
        tipini, güçlü yanlarını ve paylaşabileceğin bir kartı alırsın.
      </p>

      <nav aria-labelledby="konulara-goz-at" className="mt-6">
        <p id="konulara-goz-at" className="text-sm font-semibold text-plum-soft">
          Konulara göz at
        </p>
        <ul className="mt-2.5 flex flex-wrap gap-2">
          {konular.map((k) => (
            <li key={k.slug}>
              <Link
                href={`/konu/${k.slug}`}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 border-plum bg-white px-3 text-sm font-semibold transition-colors hover:bg-butter"
              >
                <span aria-hidden>{k.emoji}</span>
                {k.kisaAd}
              </Link>
            </li>
          ))}
          <li>
            <Link
              href="/konu"
              className="inline-flex min-h-10 items-center rounded-full px-2 text-sm font-semibold underline underline-offset-4 hover:text-cherry"
            >
              Tüm konular
            </Link>
          </li>
        </ul>
      </nav>

      {yeniler.length > 0 && (
        <section aria-labelledby="yeni-eklenenler" className="mt-14">
          <BolumBasligi
            id="yeni-eklenenler"
            baslik="Yeni eklenenler"
            aciklama="Listeye en son katılan testler. Yeni bir test geldiğinde en başa o geçer."
            dugme={{ href: "#tum-testler", label: "Hepsini gör" }}
          />
          {/* Mobilde yana kayar; kenar boşluğu sayfa kenarına taşar ki son kart yarım görünüp kaydırmayı ima etsin */}
          <ul className="-mx-4 mt-6 flex snap-x snap-mandatory scroll-px-4 gap-5 overflow-x-auto px-4 pt-2 pb-4 sm:-mx-6 sm:scroll-px-6 sm:px-6 lg:mx-0 lg:snap-none lg:overflow-visible lg:px-0">
            {yeniler.map((t) => (
              <li key={t.slug} className="w-[min(17rem,78vw)] shrink-0 snap-start lg:w-auto lg:flex-1 lg:basis-0">
                <TestCard test={t} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="tum-testler" className="mt-12">
        <BolumBasligi
          id="tum-testler"
          baslik="Tüm testler"
          aciklama={`${tests.length} test, ${secenekler.length} kategori. Bir kategori seç ya da hepsine göz at.`}
        />
        <div className="mt-6">
          <TestFiltresi secenekler={secenekler}>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {tests.map((t, i) => (
                <li key={t.slug} data-kategori={kategoriler[t.category].id}>
                  <TestCard test={t} tilt={TILTS[i % TILTS.length]} />
                </li>
              ))}
            </ul>
          </TestFiltresi>
        </div>
      </section>
      <aside className="sticker mt-14 flex flex-col items-start gap-4 bg-butter p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <div>
          <h2 className="font-display text-2xl font-extrabold">Aklında bir test fikri mi var?</h2>
          <p className="mt-1 text-plum-soft">Önerini gönder ya da sıradaki testin hangisi olacağına oy ver.</p>
        </div>
        <Link href="/oneri" className="btn btn-primary sticker sticker-press shrink-0">
          Fikir öner
        </Link>
      </aside>
    </div>
  );
}
