import type { Metadata } from "next";
import Link from "next/link";
import { OyunKarti } from "@/components/cift/oyun-sayfasi";
import { SevgililerGeriSayim } from "@/components/sezon/geri-sayim";
import { TestCard } from "@/components/tests/test-card";
import { ciftOyunlari } from "@/content/cift";
import { randevuFikirleri } from "@/content/cift/randevu";
import type { RandevuButce, RandevuFikri } from "@/content/cift/types";
import { guides } from "@/content/gifts/guides";
import { getTest } from "@/content/tests";
import { breadcrumbJsonLd, toJsonLd } from "@/lib/jsonld";
import type { Test } from "@/lib/types";

const DESC =
  "14 Şubat'a özel: sevgilinle oynayacağın çift oyunları, ilişki testleri, Sevgililer Günü hediye fikirleri ve evde ya da dışarıda randevu önerileri.";

export const metadata: Metadata = {
  title: "Sevgililer Günü'nde Ne Yapılır? 14 Şubat",
  description: DESC,
  alternates: { canonical: "/sevgililer-gunu" },
  openGraph: {
    title: "Sevgililer Günü: 14 Şubat için oyun, test ve hediye",
    description: DESC,
    url: "/sevgililer-gunu",
  },
};

const TILTS = [-0.8, 0.6, -0.4, 0.8, -0.6, 0.4];

/** Bazıları henüz eklenmemiş olabilir: index'te olmayan test sessizce atlanır. */
const TEST_SLUGS = [
  "magara-adami-testi",
  "sevgi-dili-testi",
  "hangi-tip-sevgilisin-testi",
  "boomer-testi",
  "exine-yazar-misin-testi",
];

const ANA_REHBER = "sevgililer-gunu-hediyesi";
const DIGER_REHBERLER = ["kiz-arkadasa-hediye", "erkek-arkadasa-hediye", "yildonumu-hediyesi", "500-tl-alti-hediye"];

/** 14 Şubat'a yakışan, evde ve dışarıda karışık randevu fikirleri (randevu çarkının listesinden) */
const RANDEVU_IDS = ["r-mektup", "r-fondu", "r-uc-tabak", "r-hatira-rotasi", "r-buz-pateni", "r-kahvalti-servisi"];
const BUTCE: Record<RandevuButce, string> = { 0: "Ücretsiz", 1: "Uygun", 2: "Özel gün" };

const SSS = [
  {
    q: "Sevgililer Günü'nde ne yapılır?",
    a: "Klasik akşam yemeğinin dışında pek çok seçenek var: birlikte yemek yapmak, ilk buluştuğunuz yere gitmek, bir atölyeye katılmak ya da evde çift oyunları oynamak. Karar veremiyorsanız randevu çarkını çevirin, bütçenize uygun bir plan çıksın.",
  },
  {
    q: "Sevgiliye ne hediye alınır?",
    a: "En iyi hediye, onu dinlediğini gösteren hediyedir. Kişiye özel takılar, ortak fotoğraflardan bir albüm, birlikte gidilecek bir deneyim ya da el yazısı mektuplar 14 Şubat'ta en çok sevilen seçenekler arasında. Bütçene göre fikirler için Sevgililer Günü hediye rehberine bakabilirsin.",
  },
  {
    q: "Evde Sevgililer Günü nasıl kutlanır?",
    a: "Masayı mumlarla hazırlayıp birlikte üç tabaklık bir menü pişirebilir, çikolata fondü yapabilir ya da ilişkinizin çalma listesini birlikte hazırlayabilirsiniz. Akşamı sohbet kartları veya Beni Ne Kadar Tanıyorsun oyunuyla tamamlamak, evde kutlamayı çok daha eğlenceli yapar.",
  },
  {
    q: "Sevgililer Günü ne zaman, neden 14 Şubat?",
    a: "Sevgililer Günü her yıl 14 Şubat'ta kutlanır. Gün, adını Aziz Valentinus'tan alır ve zamanla dünyanın pek çok yerinde sevgililerin birbirine sevgisini gösterdiği bir güne dönüşmüştür.",
  },
  {
    q: "Az bütçeyle Sevgililer Günü nasıl özel olur?",
    a: "Para harcamadan da unutulmaz bir gün geçirmek mümkün: sahilde termos çayı, birbirinize mektup yazmak, eski fotoğraflara bakmak ya da gün batımında yürüyüş. Önemli olan, o günü ikinize ayırmak.",
  },
  {
    q: "Uzak mesafe ilişkisinde 14 Şubat nasıl kutlanır?",
    a: "Aynı saatte görüntülü arama açıp aynı yemeği sipariş edebilir, aynı filmi eş zamanlı izleyebilir ya da Beni Ne Kadar Tanıyorsun oyununun linkini gönderip birbirinizi ne kadar tanıdığınızı ölçebilirsiniz. Kargoyla gelen küçük bir sürpriz de mesafeyi kısaltır.",
  },
];

function BolumBasligi({ id, baslik, aciklama }: { id: string; baslik: string; aciklama: string }) {
  return (
    <div>
      <h2 id={id} className="scroll-mt-24 font-display text-3xl font-bold text-balance sm:text-4xl">
        {baslik}
      </h2>
      <p className="mt-2 max-w-2xl text-plum-soft">{aciklama}</p>
    </div>
  );
}

export default function SevgililerGunuPage() {
  const testler = TEST_SLUGS.map((s) => getTest(s)).filter((t): t is Test => Boolean(t));
  const anaRehber = guides.find((g) => g.slug === ANA_REHBER);
  const digerRehberler = DIGER_REHBERLER.map((s) => guides.find((g) => g.slug === s)).filter(
    (g): g is (typeof guides)[number] => Boolean(g),
  );
  const randevular = RANDEVU_IDS.map((id) => randevuFikirleri.find((r) => r.id === id)).filter((r): r is RandevuFikri =>
    Boolean(r),
  );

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
    breadcrumbJsonLd([{ name: "Sevgililer Günü", path: "/sevgililer-gunu" }]),
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(jsonLd) }} />

      <section className="mx-auto max-w-6xl px-4 pt-10 sm:px-6 sm:pt-14">
        <div className="flex items-start gap-4">
          <span
            aria-hidden
            className="hidden size-16 shrink-0 -rotate-3 place-items-center rounded-2xl border-2 border-plum bg-blush text-4xl shadow-[3px_4px_0_0_var(--color-plum)] sm:grid"
          >
            💘
          </span>
          <h1 className="font-display text-4xl leading-[1.02] font-extrabold tracking-tight text-balance sm:text-6xl">
            Sevgililer Günü
          </h1>
        </div>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-plum-soft">
          14 Şubat, “Seni seviyorum” demenin bahanesi. Pahalı bir akşam yemeği şart değil: birlikte oynanan bir oyun,
          gülerek çözülen bir test, onu dinlediğini gösteren küçük bir hediye ya da sıradan bir akşamı özel yapan bir
          plan yeter. Hepsini senin için tek sayfada topladık.
        </p>
        <div className="mt-6">
          <SevgililerGeriSayim />
        </div>
        <nav aria-label="Sayfa içeriği" className="mt-6">
          <ul className="flex flex-wrap gap-2">
            {[
              { href: "#oyunlar", label: "Sevgilinle oyna" },
              ...(testler.length > 0 ? [{ href: "#testler", label: "Testler" }] : []),
              { href: "#hediye", label: "Hediye" },
              { href: "#randevu", label: "Randevu fikirleri" },
              { href: "#sss", label: "Sık sorulanlar" },
            ].map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className="inline-block rounded-full border-2 border-plum bg-white px-4 py-1.5 text-sm font-semibold hover:bg-blush"
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </section>

      <section aria-labelledby="oyunlar" className="mx-auto mt-16 max-w-6xl px-4 sm:px-6">
        <BolumBasligi
          id="oyunlar"
          baslik="Sevgilinle oyna"
          aciklama="Linkle uzaktan ya da yan yana tek telefonda. Hepsi ücretsiz, üyelik yok."
        />
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {ciftOyunlari.map((o, i) => (
            <li key={o.slug}>
              <OyunKarti oyun={o} tilt={TILTS[i % TILTS.length]} />
            </li>
          ))}
        </ul>
      </section>

      {testler.length > 0 && (
        <section aria-labelledby="testler" className="mx-auto mt-20 max-w-6xl px-4 sm:px-6">
          <BolumBasligi
            id="testler"
            baslik="Sevgililer Günü testleri"
            aciklama="Önce kendin çöz, sonra linki sevgiline gönder ve sonuçlarınızı karşılaştırın."
          />
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {testler.map((t, i) => (
              <TestCard key={t.slug} test={t} tilt={TILTS[(i + 1) % TILTS.length]} />
            ))}
          </div>
        </section>
      )}

      <section aria-labelledby="hediye" className="mt-24 border-y-2 border-plum bg-butter">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <BolumBasligi
            id="hediye"
            baslik="14 Şubat hediyesi"
            aciklama="Bütçene ve onun tarzına göre seçilmiş fikirler, her birinde neden iyi bir seçim olduğuyla birlikte."
          />
          <div className="mt-8 grid gap-5 lg:grid-cols-[1.2fr_1fr]">
            {anaRehber && (
              <Link
                href={`/hediye/${anaRehber.slug}`}
                className="sticker sticker-press flex flex-col bg-white p-6"
                style={{ rotate: "-0.6deg" }}
              >
                <span aria-hidden className="text-4xl">
                  {anaRehber.emoji}
                </span>
                <span className="mt-3 font-display text-2xl leading-tight font-bold">{anaRehber.title} rehberi</span>
                <span className="mt-2 flex-1 text-[15px] leading-relaxed text-plum-soft">{anaRehber.intro[0]}</span>
                <span className="mt-4 font-display font-bold text-cherry">Fikirleri gör</span>
              </Link>
            )}
            <ul className="grid gap-3 sm:grid-cols-2">
              {digerRehberler.map((g, i) => (
                <li key={g.slug} style={{ rotate: `${i % 2 ? 0.6 : -0.6}deg` }}>
                  <Link
                    href={`/hediye/${g.slug}`}
                    className="sticker sticker-press flex h-full items-center gap-3 bg-white p-4"
                  >
                    <span aria-hidden className="text-3xl">
                      {g.emoji}
                    </span>
                    <span className="font-display text-lg leading-tight font-bold">{g.title}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-8">
            <Link
              href="/hediye?kime=kiz-arkadas#bulucu"
              className="sticker sticker-press inline-block bg-cherry px-6 py-3.5 font-display text-lg font-bold text-white"
            >
              Hediye bulucuyu dene
            </Link>
          </p>
        </div>
      </section>

      <section aria-labelledby="randevu" className="mx-auto mt-20 max-w-6xl px-4 sm:px-6">
        <BolumBasligi
          id="randevu"
          baslik="Randevu fikirleri"
          aciklama="Evde mi dışarıda mı? İşte 14 Şubat'a yakışan birkaç plan. Daha fazlası randevu çarkında."
        />
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {randevular.map((r) => (
            <li key={r.id} className="flex h-full flex-col rounded-2xl border-2 border-plum bg-white p-5">
              <span className="flex items-center gap-3">
                <span aria-hidden className="text-3xl">
                  {r.emoji}
                </span>
                <span className="font-display text-lg leading-tight font-bold">{r.baslik}</span>
              </span>
              <span className="mt-2 flex-1 text-[15px] leading-relaxed text-plum-soft">{r.aciklama}</span>
              <span className="mt-3 self-start rounded-full bg-blush px-3 py-1 text-xs font-bold">
                {r.yer === "ev" ? "Evde" : "Dışarıda"} · {BUTCE[r.butce]}
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
          <Link
            href="/cift-oyunlari/randevu-carki"
            className="sticker sticker-press bg-white px-6 py-3.5 font-display text-lg font-bold"
          >
            🎡 Randevu çarkını çevir
          </Link>
          <p className="text-plum-soft">{randevuFikirleri.length} fikir arasından bütçenize uygun olanı çark seçsin.</p>
        </div>
      </section>

      <section aria-labelledby="sss" className="mx-auto mt-20 max-w-4xl px-4 sm:px-6">
        <h2 id="sss" className="scroll-mt-24 font-display text-3xl font-bold sm:text-4xl">
          Sık sorulanlar
        </h2>
        <div className="mt-5 space-y-3">
          {SSS.map((f) => (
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
      </section>
    </>
  );
}
