import Link from "next/link";
import { BultenFormu } from "@/components/bulten/bulten-formu";
import { BULTEN_ACIK } from "@/lib/bulten";

/**
 * Ana sayfadaki bülten çağrısı: "Sıradaki testi sen seç" kartının eğik, sarı zeminli dilini izler (ters yöne eğik).
 * NEXT_PUBLIC_BULTEN_ACIK kapalıyken hiç çizilmez.
 */
export function BultenKarti() {
  if (!BULTEN_ACIK) return null;
  return (
    <aside aria-labelledby="bulten-baslik" className="mx-auto mt-16 max-w-6xl px-4 sm:mt-20 sm:px-6">
      <div className="relative mx-auto max-w-3xl rotate-[1.2deg]">
        <span className="absolute -top-3.5 right-6 z-10 -rotate-2 rounded-md bg-plum px-3 py-1 text-xs font-bold tracking-[0.08em] text-paper uppercase">
          Haftada bir e-posta
        </span>
        <div className="sticker grid gap-5 bg-butter p-6 pt-8 sm:grid-cols-[1fr_1.15fr] sm:items-start sm:p-8 sm:pt-9">
          <div>
            <h2 id="bulten-baslik" className="font-display text-3xl leading-tight font-extrabold sm:text-4xl">
              Yeni test çıkınca ilk sen duy
            </h2>
            <p className="mt-2 max-w-md leading-relaxed">
              Haftanın yeni testi, günün soruları ve yeni rehber yazısı; haftada bir, kısa ve reklamsız.{" "}
              <Link href="/bulten" className="font-semibold text-cherry-dark underline">
                Bülten hakkında
              </Link>
            </p>
          </div>
          <BultenFormu />
        </div>
      </div>
    </aside>
  );
}
