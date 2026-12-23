import { sponsorlar } from "@/content/sponsorlar";
import { sponsorBul, type Sponsor, type SponsorYeri } from "@/lib/sponsor";

type Props = {
  yer: SponsorYeri;
  /** Rehberin ya da testin slug'ı */
  hedef: string;
  className?: string;
  /** Testler için; varsayılan src/content/sponsorlar.ts */
  liste?: readonly Sponsor[];
};

/**
 * Sponsorlu alan. Listede bu yer + hedef için kayıt yoksa hiçbir şey çizmez (null). Sunucu bileşenidir, tarihe
 * bakmaz: çıktı build sırasında sabitlenir, hydration farkı oluşmaz.
 * - "test": başlığın altında ince bir "Bu test X katkısıyla sunuluyor" satırı (marka adına ek getirilmez; ünlü
 *   uyumu markaya göre değiştiği için "X'in" biçimi kullanılmadı).
 * - "hediye-rehberi": "Öne çıkan ürün" çıkartma kartı.
 * Her iki biçimde de belirgin "Sponsorlu" etiketi bulunur; bağlantı rel="sponsored noopener".
 */
export function SponsorAlani({ yer, hedef, className = "", liste = sponsorlar }: Props) {
  const s = sponsorBul(liste, yer, hedef);
  if (!s) return null;

  const etiket = (
    <span className="inline-flex shrink-0 items-center rounded-full border-2 border-plum bg-butter px-2.5 py-0.5 text-xs font-bold tracking-wide text-plum uppercase">
      Sponsorlu
    </span>
  );
  const baglanti = (
    <a
      href={s.baglanti}
      target="_blank"
      rel="sponsored noopener"
      className="font-semibold text-cherry underline underline-offset-2 hover:text-cherry-dark"
    >
      {s.marka}
      <span className="sr-only"> (yeni sekmede açılır)</span>
    </a>
  );

  if (yer === "test") {
    return (
      <aside
        aria-label="Sponsorlu"
        className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-plum-soft ${className}`}
      >
        {etiket}
        <p className="min-w-0">
          Bu test {baglanti} katkısıyla sunuluyor. {s.metin}
        </p>
      </aside>
    );
  }

  return (
    <aside aria-label="Sponsorlu ürün" className={`sticker max-w-prose bg-white p-5 ${className}`}>
      <div className="flex flex-wrap items-center gap-2">
        {etiket}
        <span className="text-sm font-semibold text-plum-soft">Öne çıkan ürün</span>
      </div>
      <p className="mt-3 font-display text-xl font-bold">{baglanti}</p>
      <p className="mt-1 text-[16px] leading-relaxed">{s.metin}</p>
    </aside>
  );
}
