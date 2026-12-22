import type { Metadata } from "next";
import Link from "next/link";
import { GununSorusu } from "@/components/polls/gunun-sorusu";
import { polls } from "@/content/polls";
import { GUNUN_SORUSU_DESC, GUNUN_SORUSU_TITLE } from "@/lib/gunun-sorusu";
import { breadcrumbJsonLd, toJsonLd } from "@/lib/jsonld";
import { absoluteUrl } from "@/lib/site";

export const metadata: Metadata = {
  title: GUNUN_SORUSU_TITLE,
  description: GUNUN_SORUSU_DESC,
  alternates: { canonical: "/gunun-sorusu" },
  openGraph: { title: "Günün sorusu", description: GUNUN_SORUSU_DESC, url: "/gunun-sorusu" },
};

const SSS = [
  {
    q: "Günün sorusu ne zaman değişiyor?",
    a: "Her gece yarısı, Türkiye saatiyle 00:00'da. O gün siteye giren herkes aynı soruyu görür; sayfadaki geri sayım yeni soruya ne kadar kaldığını gösterir.",
  },
  {
    q: "Seri nasıl işliyor?",
    a: "Günün sorusuna her gün oy verdikçe serin bir artar. Bir gün atlarsan seri yeniden 1'den başlar. Aynı gün fikrini değiştirmek seriyi etkilemez.",
  },
  {
    q: "Serim ve oyum nerede saklanıyor?",
    a: "Seri yalnızca senin tarayıcında tutulur; sunucuya gönderilmez ve seninle eşleştirilmez. Oylar ise isimsiz olarak sayılır, sadece hangi seçeneğin kaç oy aldığı görünür. Tarayıcı verilerini silersen ya da başka bir cihazdan girersen seri sıfırdan başlar.",
  },
  {
    q: "Geçmiş günlerin sorularını çözebilir miyim?",
    a: "Evet. Tüm sorular Bunu mu O mu bölümünde duruyor; aşağıdaki arşivden istediğin soruyu açıp oy verebilir, herkesin dağılımını görebilirsin.",
  },
];

export default function GununSorusuPage() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: SSS.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    breadcrumbJsonLd([{ name: "Günün sorusu", path: "/gunun-sorusu" }]),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }} />
      <section className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
        <h1 className="font-display text-5xl leading-[1] font-extrabold tracking-tight sm:text-6xl">Günün sorusu</h1>
        <p className="mt-4 max-w-xl text-lg leading-relaxed text-plum-soft">
          Her gün tek bir soru, iki seçenek. Birini seç, herkesin ne dediğini gör; her gün oy verip serini büyüt.
        </p>
        <div className="mt-10">
          <GununSorusu polls={polls} shareUrl={absoluteUrl("/gunun-sorusu")} />
        </div>
        <p className="mt-4 text-sm text-plum-soft">
          Serin sadece bu tarayıcıda tutulur, hiçbir yere gönderilmez. Oylar isimsiz sayılır.
        </p>
      </section>

      <section className="mx-auto mt-16 max-w-3xl px-4 sm:px-6">
        <h2 className="font-display text-3xl font-bold">Sık sorulanlar</h2>
        <div className="mt-6 space-y-3">
          {SSS.map((f) => (
            <details key={f.q} className="rounded-2xl border-2 border-plum bg-white p-4 open:bg-blush/40">
              <summary className="cursor-pointer font-display text-lg font-bold">{f.q}</summary>
              <p className="mt-2 leading-relaxed">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-3xl px-4 sm:px-6">
        <h2 className="font-display text-3xl font-bold">Tüm sorular</h2>
        <p className="mt-3 text-plum-soft">
          Beklemek istemiyorsan arşivden istediğin soruyu aç ya da{" "}
          <Link href="/bunu-mu-o-mu" className="font-semibold text-cherry underline underline-offset-2">
            10 soruluk bir tur
          </Link>{" "}
          başlat.
        </p>
        <ul className="mt-6 grid gap-2 sm:grid-cols-2">
          {polls.map((p) => (
            <li key={p.id}>
              <Link
                href={`/bunu-mu-o-mu?soru=${p.id}`}
                className="flex min-h-11 items-center gap-2 rounded-xl border-2 border-plum bg-white px-3 py-2 text-[15px] hover:bg-blush"
              >
                <span aria-hidden>{p.aEmoji}</span>
                <span className="min-w-0 break-words">
                  {p.a} <span className="text-plum-soft">ya da</span> {p.b}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
