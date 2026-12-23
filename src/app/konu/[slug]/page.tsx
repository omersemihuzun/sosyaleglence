import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArticleCard } from "@/components/articles/article-card";
import { BracketCard } from "@/components/brackets/bracket-card";
import { OyunKarti } from "@/components/cift/oyun-sayfasi";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { BolumBasligi } from "@/components/shared/kart-parcalari";
import { TestCard } from "@/components/tests/test-card";
import { getArticle } from "@/content/articles";
import { getBracket } from "@/content/brackets";
import { getCiftOyunu } from "@/content/cift";
import { getGuide } from "@/content/gifts/guides";
import { getKonu, type Konu, konular } from "@/content/konular";
import { getTest } from "@/content/tests";
import { breadcrumbJsonLd, collectionPageJsonLd, faqPageJsonLd, pageTitle, toJsonLd } from "@/lib/jsonld";

/** Tüm parametreler build sırasında bilinir: sayfa tamamen statik üretilir. */
export const ensureStatic = "navigation";

const TILTS = [-0.8, 0.6, -0.4, 0.8, -0.6, 0.4];

const mevcut = <T,>(x: T | undefined): x is T => x !== undefined;

/** Konudaki slug'ları içerik nesnelerine çevirir; bulunamayan (birim testi yakalar) sessizce düşer. */
function icerikler(k: Konu) {
  return {
    testler: k.testler.map(getTest).filter(mevcut),
    makaleler: k.makaleler.map(getArticle).filter(mevcut),
    ciftOyunlari: (k.ciftOyunlari ?? []).map(getCiftOyunu).filter(mevcut),
    elemeler: (k.elemeler ?? []).map(getBracket).filter(mevcut),
    hediyeRehberleri: (k.hediyeRehberleri ?? []).map(getGuide).filter(mevcut),
  };
}

export function generateStaticParams() {
  return konular.map((k) => ({ slug: k.slug }));
}

export async function generateMetadata({ params }: PageProps<"/konu/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const k = getKonu(slug);
  if (!k) return {};
  return {
    title: { absolute: pageTitle(k.metaTitle) },
    description: k.metaDescription,
    alternates: { canonical: `/konu/${k.slug}` },
    openGraph: { title: k.baslik, description: k.metaDescription, url: `/konu/${k.slug}` },
  };
}

export default function KonuPage({ params }: PageProps<"/konu/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <KonuIcerik params={params} />
    </Suspense>
  );
}

async function KonuIcerik({ params }: { params: PageProps<"/konu/[slug]">["params"] }) {
  const { slug } = await params;
  const konu = getKonu(slug);
  if (!konu) notFound();

  const { testler, makaleler, ciftOyunlari, elemeler, hediyeRehberleri } = icerikler(konu);
  const path = `/konu/${konu.slug}`;
  const digerKonular = konular.filter((k) => k.slug !== konu.slug);

  const jsonLd = [
    collectionPageJsonLd({
      name: konu.baslik,
      description: konu.metaDescription,
      path,
      items: [
        ...testler.map((t) => ({ name: t.title, path: `/testler/${t.slug}` })),
        ...makaleler.map((a) => ({ name: a.title, path: `/rehber/${a.slug}` })),
        ...ciftOyunlari.map((o) => ({ name: o.baslik, path: `/cift-oyunlari/${o.slug}` })),
        ...elemeler.map((b) => ({ name: b.title, path: `/eleme/${b.slug}` })),
        ...hediyeRehberleri.map((g) => ({ name: g.title, path: `/hediye/${g.slug}` })),
      ],
    }),
    faqPageJsonLd(konu.sss),
    breadcrumbJsonLd([
      { name: "Konular", path: "/konu" },
      { name: konu.baslik, path },
    ]),
  ];

  const bolumler = [
    { id: "testler", label: "Testler", var: testler.length > 0 },
    { id: "rehberler", label: "Rehber yazıları", var: makaleler.length > 0 },
    { id: "cift-oyunlari", label: "Çift oyunları", var: ciftOyunlari.length > 0 },
    { id: "eleme-oyunlari", label: "Eleme oyunları", var: elemeler.length > 0 },
    { id: "hediye", label: "Hediye rehberleri", var: hediyeRehberleri.length > 0 },
    { id: "sss", label: "Sık sorulanlar", var: true },
  ].filter((b) => b.var);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }} />

      <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-12">
        <nav aria-label="Konum" className="text-sm font-semibold text-plum-soft">
          <Link href="/konu" className="hover:text-cherry">
            Konular
          </Link>
          <span aria-hidden> / </span>
          <span>{konu.baslik}</span>
        </nav>

        <div className="mt-5 flex items-start gap-4">
          <span
            aria-hidden
            className="hidden size-16 shrink-0 -rotate-3 place-items-center rounded-2xl border-2 border-plum text-4xl shadow-[3px_4px_0_0_var(--color-plum)] sm:grid"
            style={{ background: konu.renk }}
          >
            {konu.emoji}
          </span>
          <h1 className="font-display text-4xl leading-[1.02] font-extrabold tracking-tight text-balance sm:text-6xl">
            {konu.baslik}
          </h1>
        </div>

        <div className="mt-6 max-w-3xl space-y-4 text-[17px] leading-[1.75]">
          {konu.giris.map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        <nav aria-label="Sayfa içeriği" className="mt-8">
          <ul className="flex flex-wrap gap-2">
            {bolumler.map((b) => (
              <li key={b.id}>
                <a
                  href={`#${b.id}`}
                  className="inline-flex min-h-11 items-center rounded-full border-2 border-plum bg-white px-4 text-sm font-semibold hover:bg-blush"
                >
                  {b.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      {testler.length > 0 && (
        <section aria-labelledby="testler" className="mx-auto mt-16 max-w-6xl px-4 sm:px-6">
          <BolumBasligi id="testler" baslik="Testler" aciklama="Çöz, sonucunu paylaş ya da biriyle karşılaştır." />
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {testler.map((t, i) => (
              <li key={t.slug}>
                <TestCard test={t} tilt={TILTS[i % TILTS.length]} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {makaleler.length > 0 && (
        <section aria-labelledby="rehberler" className="mx-auto mt-20 max-w-6xl px-4 sm:px-6">
          <BolumBasligi
            id="rehberler"
            baslik="Rehber yazıları"
            aciklama="Testlerin arkasındaki fikirler ve uygulanabilir öneriler, sade bir dille."
          />
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {makaleler.map((a, i) => (
              <li key={a.slug}>
                <ArticleCard article={a} tilt={TILTS[(i + 1) % TILTS.length]} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {ciftOyunlari.length > 0 && (
        <section aria-labelledby="cift-oyunlari" className="mx-auto mt-20 max-w-6xl px-4 sm:px-6">
          <BolumBasligi
            id="cift-oyunlari"
            baslik="Çift oyunları"
            aciklama="Linkle uzaktan ya da yan yana tek telefonda. Hepsi ücretsiz, üyelik yok."
          />
          <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ciftOyunlari.map((o, i) => (
              <li key={o.slug}>
                <OyunKarti oyun={o} tilt={TILTS[(i + 2) % TILTS.length]} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {elemeler.length > 0 && (
        <section aria-labelledby="eleme-oyunlari" className="mx-auto mt-20 max-w-6xl px-4 sm:px-6">
          <BolumBasligi
            id="eleme-oyunlari"
            baslik="Eleme oyunları"
            aciklama="Her turda ikisinden birini seç, sonunda tek bir şampiyon kalsın."
          />
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {elemeler.map((b, i) => (
              <li key={b.slug}>
                <BracketCard bracket={b} tilt={TILTS[(i + 3) % TILTS.length]} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {hediyeRehberleri.length > 0 && (
        <section aria-labelledby="hediye" className="mx-auto mt-20 max-w-6xl px-4 sm:px-6">
          <BolumBasligi
            id="hediye"
            baslik="Hediye rehberleri"
            aciklama="Bütçeye ve kişiye göre seçilmiş fikirler, her birinde neden iyi bir seçim olduğuyla birlikte."
          />
          <ul className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {hediyeRehberleri.map((g, i) => (
              <li key={g.slug} style={{ rotate: `${i % 2 ? 0.6 : -0.6}deg` }}>
                <Link
                  href={`/hediye/${g.slug}`}
                  className="sticker sticker-press flex h-full items-center gap-3 bg-white px-4 py-3.5"
                >
                  <span aria-hidden className="text-2xl">
                    {g.emoji}
                  </span>
                  <span className="font-display text-lg leading-tight font-bold">{g.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {konu.digerBaglantilar && konu.digerBaglantilar.length > 0 && (
        <section aria-labelledby="ayrica" className="mx-auto mt-16 max-w-6xl px-4 sm:px-6">
          <h2 id="ayrica" className="font-display text-xl font-bold">
            Bunlara da göz at
          </h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {konu.digerBaglantilar.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className="inline-flex min-h-11 items-center rounded-full border-2 border-plum bg-white px-4 text-[15px] font-semibold hover:bg-blush"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="sss" className="mx-auto mt-20 max-w-4xl px-4 sm:px-6">
        <h2 id="sss" className="scroll-mt-24 font-display text-3xl font-bold sm:text-4xl">
          Sık sorulanlar
        </h2>
        <div className="mt-5 space-y-3">
          {konu.sss.map((f) => (
            <details key={f.q} className="group rounded-2xl border-2 border-plum bg-white p-5 open:bg-paper">
              <summary className="cursor-pointer list-none font-display text-lg leading-snug font-bold marker:hidden">
                <span className="flex items-start justify-between gap-4">
                  {f.q}
                  <span aria-hidden className="shrink-0 transition-transform group-open:rotate-45">
                    +
                  </span>
                </span>
              </summary>
              <p className="mt-3 text-[16px] leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-8 rounded-xl bg-blush px-4 py-3 text-sm">
          Testler ve rehberler eğlence ve bilgilendirme amaçlıdır, uzman görüşü yerine geçmez.
        </p>
      </section>

      <section aria-labelledby="diger-konular" className="mx-auto mt-16 max-w-6xl px-4 sm:px-6">
        <h2 id="diger-konular" className="font-display text-2xl font-bold">
          Diğer konular
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {digerKonular.map((k) => (
            <li key={k.slug}>
              <Link
                href={`/konu/${k.slug}`}
                className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-plum bg-white px-4 text-[15px] font-semibold hover:bg-butter"
              >
                <span aria-hidden>{k.emoji}</span>
                {k.kisaAd}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
