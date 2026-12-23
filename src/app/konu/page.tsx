import type { Metadata } from "next";
import Link from "next/link";
import { KONULAR_DESC as DESC, KONULAR_TITLE, konuIcerikSayisi, konular } from "@/content/konular";
import { breadcrumbJsonLd, collectionPageJsonLd, toJsonLd } from "@/lib/jsonld";

export const metadata: Metadata = {
  title: KONULAR_TITLE,
  description: DESC,
  alternates: { canonical: "/konu" },
  openGraph: { title: "Konular", description: DESC, url: "/konu" },
};

export default function KonularPage() {
  const jsonLd = [
    collectionPageJsonLd({
      name: "Konular",
      description: DESC,
      path: "/konu",
      items: konular.map((k) => ({ name: k.baslik, path: `/konu/${k.slug}` })),
    }),
    breadcrumbJsonLd([{ name: "Konular", path: "/konu" }]),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }} />
      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
        <h1 className="max-w-3xl font-display text-5xl leading-[1] font-extrabold tracking-tight sm:text-6xl">
          Konular
        </h1>
        <p className="mt-5 max-w-xl text-lg leading-relaxed text-plum-soft">
          Aklındaki soruya göre başla. Her konu sayfasında o konudaki testleri, rehber yazılarını, oyunları ve sık
          sorulan soruların cevaplarını bir arada bulursun.
        </p>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {konular.map((k, i) => (
            <li key={k.slug} style={{ rotate: `${i % 2 ? 0.6 : -0.6}deg` }}>
              <Link href={`/konu/${k.slug}`} className="sticker sticker-press flex h-full flex-col bg-white p-5">
                <span
                  aria-hidden
                  className="grid size-14 place-items-center rounded-xl border-2 border-plum text-3xl"
                  style={{ background: k.renk }}
                >
                  {k.emoji}
                </span>
                <span className="mt-3 font-display text-xl leading-tight font-bold text-balance">{k.baslik}</span>
                <span className="mt-2 flex-1 text-[15px] leading-relaxed text-plum-soft">{k.ozet}</span>
                <span className="mt-4 inline-block self-start rounded-full bg-blush px-3 py-1 text-xs font-bold tabular-nums">
                  {konuIcerikSayisi(k)} içerik
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
