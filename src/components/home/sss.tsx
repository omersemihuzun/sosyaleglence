import Link from "next/link";
import { toJsonLd } from "@/lib/jsonld";

type Soru = { q: string; a: string; link?: { href: string; label: string } };

/** Cevaplar Hakkımızda, Editoryal ilkeler ve Gizlilik sayfalarında yazanlarla birebir uyumlu tutulur. */
const SORULAR: Soru[] = [
  {
    q: "Sosyal Eğlence nedir?",
    a: "Gerçek hayattan senaryolarla hazırlanmış Türkçe ilişki ve kişilik testleri, çift oyunları, eleme oyunları, burç uyumu ve hediye önerilerinin bulunduğu ücretsiz bir eğlence sitesi.",
  },
  {
    q: "Testler bilimsel mi?",
    a: "Hayır, testler eğlence ve kendini tanıma amaçlıdır; psikolojik tanı yerine geçmez. Yine de her test yayından önce otomatik bir kalite kontrolünden geçer: sonuçların birbirinden ayrışıp ayrışmadığı ve rastgele cevaplarda tek bir sonucun baskın çıkıp çıkmadığı ölçülür.",
    link: { href: "/editoryal-ilkeler", label: "Editoryal ilkeler" },
  },
  {
    q: "Cevaplarım nerede saklanıyor?",
    a: "Cevapların tek tek ve kişiye bağlı olarak saklanmaz; yalnızca hangi sonucun kaç kez çıktığı gibi anonim sayaçlar tutulur. Kendi sonuçların tarayıcında durur, Sonuçlarım sayfasından silebilirsin.",
    link: { href: "/gizlilik", label: "Gizlilik" },
  },
  {
    q: "Ücretli mi, üye olmam gerekiyor mu?",
    a: "Hayır. Bütün testler ve oyunlar ücretsiz, üyelik ya da e-posta istemiyoruz. Hediye bağlantılarından yapılan alışverişlerden komisyon alabiliriz.",
  },
  {
    q: "Sonucumu sevgilimle karşılaştırabilir miyim?",
    a: "Evet. Sonuç sayfasında bir karşılaştırma bağlantısı oluşturup gönder; o da testi çözünce uyum yüzdenizi ve farklarınızı birlikte görürsünüz. Bağlantı 30 gün sonra kendiliğinden silinir.",
  },
  {
    q: "Test fikri önerebilir miyim?",
    a: "Evet. Fikir öner sayfasından aklındaki testi yazabilir, hazırlamayı düşündüğümüz testlerden hangisinin önce gelmesini istediğini oylayabilirsin.",
    link: { href: "/oneri", label: "Fikir öner" },
  },
];

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: SORULAR.map((s) => ({
    "@type": "Question",
    name: s.q,
    acceptedAnswer: { "@type": "Answer", text: s.a },
  })),
};

/** Ana sayfa SSS ızgarası: iki sütun, sol kenarında kalın sarı çizgi olan kartlar ve FAQPage yapılandırılmış verisi. */
export function Sss() {
  return (
    <section aria-labelledby="sss-baslik" className="mx-auto mt-20 max-w-6xl px-4 sm:mt-24 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(JSON_LD) }} />
      <h2 id="sss-baslik" className="baski font-display text-3xl leading-tight font-extrabold sm:text-4xl">
        Sık sorulan sorular
      </h2>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {SORULAR.map((s) => (
          <div
            key={s.q}
            className="rounded-2xl border-2 border-plum bg-white py-5 pr-5 pl-8 shadow-[inset_10px_0_0_0_var(--color-butter),inset_12px_0_0_0_var(--color-plum)]"
          >
            <h3 className="font-display text-xl leading-snug font-bold">{s.q}</h3>
            <p className="mt-2 leading-relaxed text-plum-soft">{s.a}</p>
            {s.link && (
              <Link
                href={s.link.href}
                className="mt-2 inline-flex min-h-11 items-center font-semibold text-cherry underline underline-offset-4 hover:text-cherry-dark"
              >
                {s.link.label}
              </Link>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
