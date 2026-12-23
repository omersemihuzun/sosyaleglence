import type { Metadata } from "next";
import Link from "next/link";
import { BultenFormu } from "@/components/bulten/bulten-formu";
import { BULTEN_ACIK, ONAY_SURESI_SAAT } from "@/lib/bulten";
import { breadcrumbJsonLd, toJsonLd } from "@/lib/jsonld";

export const metadata: Metadata = {
  title: "Haftalık E-posta Bülteni",
  description:
    "Haftada bir e-posta: yeni test, haftanın Bunu mu O mu soruları ve yeni rehber yazısı. Çift onaylı kayıt, tek tıkla çıkış, reklam ve takip yok.",
  alternates: { canonical: "/bulten" },
};

const ICERIK = [
  { emoji: "🧪", baslik: "Bu haftanın yeni testi", metin: "Siteye eklenen en yeni test, herkesten önce kutunda." },
  {
    emoji: "🤔",
    baslik: "Haftanın soruları",
    metin: 'Önümüzdeki yedi günün "Bunu mu O mu?" ikilemleri; hangisine ne diyeceğini şimdiden düşün.',
  },
  { emoji: "📖", baslik: "Yeni rehber yazısı", metin: "İlişkiler ve kişilik üzerine en son yazdığımız rehber." },
];

/** Bayrak kapalıyken (NEXT_PUBLIC_BULTEN_ACIK) form çizilmez, sayfa "yakında" der. */
export default function BultenPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 pt-10 sm:pt-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd([{ name: "Bülten", path: "/bulten" }])) }}
      />
      <h1 className="font-display text-[clamp(2.5rem,8vw,3.75rem)] leading-[1] font-extrabold tracking-tight text-balance">
        Haftanın en iyileri e-postana gelsin
      </h1>
      <p className="mt-5 text-lg leading-relaxed text-plum-soft">
        Haftada bir, kısa bir e-posta. Ne zaman yeni bir şey eklediğimizi kaçırma; gerisi bizden.
      </p>

      <ul className="mt-8 grid gap-3 sm:grid-cols-3">
        {ICERIK.map((i, n) => (
          <li key={i.baslik} className="sticker bg-white p-5" style={{ rotate: `${n === 1 ? 0.8 : -0.8}deg` }}>
            <span aria-hidden className="text-3xl">
              {i.emoji}
            </span>
            <p className="mt-2 font-display text-xl leading-tight font-bold">{i.baslik}</p>
            <p className="mt-1 text-sm text-plum-soft">{i.metin}</p>
          </li>
        ))}
      </ul>

      <div className="relative mt-12 -rotate-[0.8deg]">
        <span className="absolute -top-3.5 left-6 z-10 rotate-2 rounded-md bg-plum px-3 py-1 text-xs font-bold tracking-[0.08em] text-paper uppercase">
          {BULTEN_ACIK ? "Haftada bir e-posta" : "Yakında"}
        </span>
        <div className="sticker bg-butter p-6 pt-8 sm:p-8 sm:pt-9">
          {BULTEN_ACIK ? (
            <>
              <h2 className="font-display text-3xl leading-tight font-extrabold">Abone ol</h2>
              <p className="mt-2 mb-5 max-w-lg leading-relaxed">
                Adresini yaz, onay kutusunu işaretle. Sana bir onay bağlantısı göndereceğiz; tıklayıp onaylayana kadar
                bülten gelmez.
              </p>
              <BultenFormu />
            </>
          ) : (
            <>
              <h2 className="font-display text-3xl leading-tight font-extrabold">Bülten çok yakında</h2>
              <p className="mt-2 max-w-lg leading-relaxed">
                Haftalık bülteni hazırlıyoruz. Kayıt açıldığında bu sayfadan abone olabileceksin. O zamana kadar yeni
                testler için{" "}
                <Link href="/testler" className="font-semibold text-cherry-dark underline">
                  testler sayfasına
                </Link>{" "}
                göz atabilirsin.
              </p>
            </>
          )}
        </div>
      </div>

      <section className="mt-12" aria-labelledby="sss-bulten">
        <h2 id="sss-bulten" className="font-display text-3xl font-bold">
          Sık sorulanlar
        </h2>
        <dl className="mt-4 space-y-5 text-[17px] leading-relaxed">
          <div>
            <dt className="font-bold">Ne sıklıkla gelir?</dt>
            <dd className="mt-1 text-plum-soft">
              Haftada bir kez. Ara ara duyuru ya da reklam e-postası göndermiyoruz.
            </dd>
          </div>
          <div>
            <dt className="font-bold">Neden bir onay e-postası geliyor?</dt>
            <dd className="mt-1 text-plum-soft">
              Adresi gerçekten senin yazdığından emin olmak için (çift onay). Bağlantı {ONAY_SURESI_SAAT} saat geçerli;
              onaylamazsan kaydın kendiliğinden silinir ve sana bülten gitmez.
            </dd>
          </div>
          <div>
            <dt className="font-bold">Hangi bilgimi saklıyorsunuz?</dt>
            <dd className="mt-1 text-plum-soft">
              Yalnızca e-posta adresini, onayladığın zamanı ve onayladığın metnin sürümünü. İsim, telefon ya da açılma
              ve tıklama takibi yok. Ayrıntılar{" "}
              <Link href="/gizlilik#bulten" className="font-semibold text-cherry underline">
                gizlilik sayfasında
              </Link>
              .
            </dd>
          </div>
          <div>
            <dt className="font-bold">Nasıl çıkarım?</dt>
            <dd className="mt-1 text-plum-soft">
              Her e-postanın altındaki &quot;Abonelikten çık&quot; bağlantısıyla, tek tıkla. Çıktığında adresin kalıcı
              olarak silinir.
            </dd>
          </div>
        </dl>
      </section>
    </section>
  );
}
