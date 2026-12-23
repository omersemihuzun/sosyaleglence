import type { Metadata } from "next";
import Link from "next/link";
import { BracketCard } from "@/components/brackets/bracket-card";
import { OyunKarti } from "@/components/cift/oyun-sayfasi";
import { BultenKarti } from "@/components/home/bulten-karti";
import { HeroKolaj } from "@/components/home/hero-kolaj";
import { KayanBant } from "@/components/home/kayan-bant";
import { PopulerKonular } from "@/components/home/populer-konular";
import { RakamSeridi } from "@/components/home/rakam-seridi";
import { Sss } from "@/components/home/sss";
import { ToplulukCagrisi } from "@/components/home/topluluk-cagrisi";
import { DailyPoll } from "@/components/polls/daily-poll";
import { LiveQuestion } from "@/components/tests/live-question";
import { TestCard } from "@/components/tests/test-card";
import { brackets } from "@/content/brackets";
import { ciftOyunlari } from "@/content/cift";
import { burclar } from "@/content/burclar";
import { guides } from "@/content/gifts/guides";
import { recipients, type Recipient } from "@/content/gifts/types";
import { polls } from "@/content/polls";
import { getTest, tests } from "@/content/tests";
import { navItems } from "@/lib/nav";
import type { Test } from "@/lib/types";

const TILTS = [-1, 0.7, -0.4, 0.9, -0.8, 0.5];

/** Hero'daki kıskançlık testi dışında, türleri karışık altı test: ilişki, arkadaşlık, kişilik ve "seç" formatı. */
const FEATURED_TESTS = [
  "magara-adami-testi",
  "red-flag-testi",
  "situationship-testi",
  "hangi-tip-sevgilisin-testi",
  "toksik-arkadas-testi",
  "sofra-kur-sehir-testi",
];
const FEATURED_GUIDES = [
  "sevgiliye-yilbasi-hediyesi",
  "erkek-arkadasa-hediye",
  "kiz-arkadasa-hediye",
  "500-tl-alti-hediye",
];

/** Bölümler arası ritim: büyük bölümler aynı aralıkla ayrılır, birbirine bağlı bloklar `mt-6` ile gruplanır. */
const SECTION = "mx-auto mt-20 max-w-6xl px-4 sm:mt-24 sm:px-6";

/** `baski`: kayık baskı efekti; ölçülü kullanılsın diye yalnızca sayfanın ana bölüm başlığında açılır. */
function SectionHead({ title, blurb, href, baski }: { title: string; blurb?: string; href: string; baski?: boolean }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="max-w-2xl">
        <h2
          className={`font-display text-3xl leading-tight text-balance sm:text-4xl ${baski ? "baski font-extrabold" : "font-bold"}`}
        >
          {title}
        </h2>
        {blurb && <p className="mt-2 text-plum-soft">{blurb}</p>}
      </div>
      <Link
        href={href}
        className="inline-flex min-h-11 shrink-0 items-center rounded-full border-2 border-plum bg-white px-4 font-display font-bold transition-colors hover:bg-blush"
      >
        Hepsini gör
      </Link>
    </div>
  );
}

// Başlık ve açıklama layout varsayılanından gelir; kanonik adres sadece ana sayfaya ait olduğu için burada
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  const hero = getTest("kiskanclik-testi")!;
  const featuredTests = FEATURED_TESTS.map((s) => getTest(s)).filter((t): t is Test => Boolean(t));
  const featuredGuides = FEATURED_GUIDES.map((s) => guides.find((g) => g.slug === s)).filter(
    (g): g is (typeof guides)[number] => Boolean(g),
  );

  return (
    <>
      <div className="noktali relative isolate">
        {/* Sıra dar ekranda: giriş, canlı soru, konular ve rakamlar ("ilk soruyu cevapla" çağrısı soruya yakın kalır).
            Geniş ekranda giriş ve ekleri sol sütunda alt alta, soru sağda iki satırı kaplar. */}
        <section className="mx-auto grid max-w-6xl gap-10 px-4 pt-10 pb-12 sm:px-6 sm:pt-16 sm:pb-16 lg:grid-cols-[1fr_1.05fr] lg:grid-rows-[auto_1fr] lg:gap-x-14 lg:gap-y-0">
          <div className="lg:col-start-1 lg:row-start-1">
            <h1 className="baski font-display text-[clamp(2.75rem,7vw,4.75rem)] leading-[0.95] font-extrabold tracking-[-0.03em] text-balance">
              Kendini tanıdığını mı sanıyorsun?
            </h1>
            <p className="mt-6 max-w-md text-lg leading-relaxed text-plum-soft">
              Gerçek hayattan senaryolarla hazırlanmış ilişki ve kişilik testleri. Kolay cevap yok, tek bir puan da yok.
              Sonunda seni anlatan bir profil ve paylaşabileceğin bir kart var.
            </p>
            {/* Tek güçlü çağrı; hediye ve diğer bölümler hemen aşağıdaki şeritte */}
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
              <Link href="/testler" className="sticker sticker-press btn btn-lg btn-primary">
                Testlere göz at
              </Link>
              <span className="text-sm text-plum-soft">ya da ilk soruyu hemen cevapla</span>
            </div>
          </div>
          {/* Geniş ekranda canlı soru kartı, arkasından taşan üç paylaşım kartının önünde durur */}
          <div className="relative self-center lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:pt-28">
            <HeroKolaj />
            <div className="relative z-10">
              <LiveQuestion test={hero} />
            </div>
          </div>
          <div className="lg:col-start-1 lg:row-start-2">
            <PopulerKonular />
            <RakamSeridi />
          </div>
        </section>
      </div>

      <KayanBant />

      <nav aria-label="Bölümler" className="mx-auto mt-12 max-w-6xl px-4 sm:px-6">
        {/* Yedi bölüm: geniş ekranda tek satır, dar ekranda son kart boş kalan yeri doldurur */}
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {navItems.map((m, i) => (
            <li
              key={m.href}
              className="last:odd:col-span-2 sm:last:odd:col-span-1"
              style={{ rotate: `${TILTS[i % TILTS.length] * 0.6}deg` }}
            >
              <Link href={m.href} className="sticker sticker-press flex h-full flex-col bg-white p-4">
                <span aria-hidden className="text-3xl">
                  {m.emoji}
                </span>
                <span className="mt-2 font-display text-lg leading-tight font-bold">{m.label}</span>
                <span className="mt-1 text-sm leading-snug text-plum-soft">{m.blurb}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <aside aria-label="Sezon" className="mx-auto mt-6 max-w-6xl px-4 sm:px-6">
        <Link
          href="/sevgililer-gunu"
          className="sticker sticker-press flex flex-col gap-3 bg-blush p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"
        >
          <span className="flex items-center gap-4">
            <span aria-hidden className="text-4xl">
              💘
            </span>
            <span>
              <span className="block font-display text-2xl leading-tight font-extrabold">14 Şubat yaklaşıyor</span>
              <span className="mt-1 block text-plum-soft">
                Sevgililer Günü için oyunlar, testler, hediye ve randevu fikirleri tek sayfada.
              </span>
            </span>
          </span>
          <span className="shrink-0 self-start rounded-full bg-cherry px-4 py-2 font-display font-bold text-white sm:self-auto">
            Sevgililer Günü
          </span>
        </Link>
      </aside>

      <section className={SECTION}>
        <SectionHead
          title="Öne çıkan testler"
          blurb={`${tests.length} testin içinden karışık bir seçki.`}
          href="/testler"
          baski
        />
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredTests.map((t, i) => (
            <TestCard key={t.slug} test={t} tilt={TILTS[i % TILTS.length]} />
          ))}
        </div>
      </section>

      <ToplulukCagrisi />

      <section className={SECTION}>
        <SectionHead
          title="Sevgilinle oyna"
          blurb="Linkle uzaktan ya da yan yana tek telefonda: çiftler için beş oyun."
          href="/cift-oyunlari"
        />
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {ciftOyunlari.slice(0, 4).map((o, i) => (
            <OyunKarti key={o.slug} oyun={o} tilt={TILTS[(i + 2) % TILTS.length]} />
          ))}
        </div>
      </section>

      <section className={SECTION}>
        <SectionHead
          title="Eleme oyunları"
          blurb="16 seçenek, her turda ikisinden biri. Sonunda tek şampiyon."
          href="/eleme"
        />
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {brackets.slice(0, 3).map((b, i) => (
            <BracketCard key={b.slug} bracket={b} tilt={TILTS[(i + 1) % TILTS.length]} />
          ))}
        </div>
      </section>

      <section className={SECTION}>
        <DailyPoll polls={polls} />
      </section>

      <section className="mx-auto mt-6 max-w-6xl px-4 sm:px-6">
        <div className="sticker flex flex-col gap-5 bg-white p-6 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-3xl font-extrabold sm:text-4xl">Koç ile Aslan anlaşır mı?</h2>
            <p className="mt-1 text-plum-soft">İki burç seç, aşkta ve arkadaşlıkta uyumunuzu gör.</p>
            <ul className="mt-4 flex flex-wrap gap-1.5 text-2xl" aria-hidden>
              {burclar.map((b) => (
                <li key={b.slug}>{b.emoji}</li>
              ))}
            </ul>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/burc-uyumu/koc-ve-aslan" className="sticker sticker-press btn btn-secondary">
              Koç ve Aslan
            </Link>
            <Link href="/burclar" className="sticker sticker-press btn btn-primary">
              Burç uyumunu hesapla
            </Link>
          </div>
        </div>
        <div className="sticker mt-5 flex flex-col gap-4 bg-blush p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <h2 className="font-display text-3xl font-extrabold sm:text-4xl">İsimleriniz ne kadar uyumlu?</h2>
            <p className="mt-1 text-plum-soft">İki ismi yaz, tutku, iletişim, güven ve eğlence puanınızı gör.</p>
          </div>
          <Link href="/ask-testi" className="sticker sticker-press btn btn-primary shrink-0">
            İsimle aşk testi
          </Link>
        </div>
      </section>

      <section className="mt-20 border-y-2 border-plum bg-butter sm:mt-24">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <h2 className="font-display text-4xl leading-[1] font-extrabold tracking-tight sm:text-5xl">
              Kime hediye alıyorsun?
            </h2>
            <p className="mt-4 max-w-sm text-lg leading-relaxed">
              Seç, bütçeni söyle. Ne sevdiğine göre fikirleri ve üç mağazadaki fiyatları birlikte gösterelim.
            </p>
            <ul className="mt-6 flex flex-wrap gap-2">
              {(Object.keys(recipients) as Recipient[]).map((r) => (
                <li key={r}>
                  <Link
                    href={`/hediye?kime=${r}#bulucu`}
                    className="inline-flex min-h-11 items-center rounded-full border-2 border-plum bg-paper px-4 font-semibold transition-colors hover:bg-white"
                  >
                    {recipients[r]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <ul className="grid gap-3 self-center sm:grid-cols-2">
            {featuredGuides.map((g, i) => (
              <li key={g.slug} style={{ rotate: `${i % 2 ? 0.8 : -0.8}deg` }}>
                <Link href={`/hediye/${g.slug}`} className="sticker sticker-press flex h-full flex-col bg-white p-5">
                  <span aria-hidden className="text-3xl">
                    {g.emoji}
                  </span>
                  <span className="mt-3 font-display text-xl leading-tight font-bold">{g.title}</span>
                  <span className="mt-1 line-clamp-2 text-sm text-plum-soft">{g.intro[0]}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <BultenKarti />

      <Sss />
    </>
  );
}
