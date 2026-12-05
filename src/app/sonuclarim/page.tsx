import type { Metadata } from "next";
import { SonuclarimIstemci } from "@/components/sonuclarim/istemci";
import { tests } from "@/content/tests";
import type { KatalogTest } from "@/lib/sonuclarim";

export const metadata: Metadata = {
  title: "Sonuçlarım",
  description:
    "Bu tarayıcıda çözdüğün testlerin sonuçları tek yerde. Sonucuna geri dön ya da henüz çözmediğin bir testi seç.",
  alternates: { canonical: "/sonuclarim" },
  // Kişiye özel liste, içerik tarayıcıda: dizine girmesin
  robots: { index: false, follow: true },
};

/** Tarayıcıya yalnızca listeyi çizmeye yetecek kadar test bilgisi gider (soru metinleri değil). */
const katalog: KatalogTest[] = tests.map((t) => ({
  slug: t.slug,
  title: t.title,
  summary: t.summary,
  emoji: t.emoji,
  color: t.color,
  questions: t.questions.length,
  results: t.results.map((r) => ({ id: r.id, name: r.name, emoji: r.emoji })),
}));

export default function SonuclarimPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 pt-10 sm:px-6 sm:pt-14">
      <h1 className="font-display text-5xl leading-[1] font-extrabold tracking-tight">Sonuçlarım</h1>
      <p className="mt-4 max-w-prose text-lg text-plum-soft">
        Bu tarayıcıda çözdüğün testler. Bir sonuca dokun, ayrıntılarına ve paylaşım kartına geri dön.
      </p>
      <div className="mt-8">
        <SonuclarimIstemci katalog={katalog} />
      </div>
    </section>
  );
}
