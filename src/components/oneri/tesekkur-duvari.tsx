import Link from "next/link";
import { katkidaBulunanlar } from "@/content/katkida-bulunanlar";

const cip =
  "inline-flex min-h-11 items-center rounded-full border-2 border-plum bg-paper px-4 py-1.5 text-[15px] font-semibold";

/**
 * "Fikirleriyle katkı verenler": siteye giren önerilerin sahiplerine teşekkür. Liste boşken ilk katkıya davet eder.
 * Sondaki "Sen?" çipi öneri formuna götürür.
 */
export function TesekkurDuvari() {
  const kisiler = katkidaBulunanlar;
  return (
    <section
      aria-labelledby="tesekkur-baslik"
      className="rounded-3xl border-2 border-dashed border-plum bg-white/70 p-5 sm:p-7"
    >
      <h2 id="tesekkur-baslik" className="font-display text-2xl font-bold sm:text-3xl">
        Fikirleriyle katkı verenler
      </h2>
      <p className="mt-2 text-plum-soft">
        {kisiler.length > 0
          ? "Önerisi ya da düzeltmesi siteye giren herkese teşekkürler. Rumuzlar, öneriyle birlikte yazıldığı hâliyle."
          : "İlk katkıyı sen yap: fikrin ya da düzeltmen siteye girerse rumuzun burada yer alır."}
      </p>
      <ul className="mt-5 flex flex-wrap gap-2" aria-label="Katkı verenler">
        {kisiler.map((ad) => (
          <li key={ad}>
            <span className={cip}>{ad}</span>
          </li>
        ))}
        <li>
          <Link href="/oneri#oneri-baslik" className="btn btn-primary sticker sticker-press py-1.5 text-[15px]">
            Sen?<span className="sr-only"> Fikrini gönder</span>
          </Link>
        </li>
      </ul>
    </section>
  );
}
