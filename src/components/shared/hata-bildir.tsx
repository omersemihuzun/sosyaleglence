import Link from "next/link";

/**
 * "Hata mı gördün?" kutusu: okuru, sayfanın yolu ön doldurulmuş düzeltme formuna götürür.
 * `yol` sitenin kendi yolu olmalı ("/rehber/ghosting-nedir"); form başka adresi zaten kabul etmez.
 */
export function HataBildir({ yol, className = "" }: { yol: string; className?: string }) {
  const href = `/oneri?${new URLSearchParams({ tur: "duzeltme", sayfa: yol })}#oneri-baslik`;
  return (
    <aside
      aria-label="Hata mı gördün?"
      className={`flex flex-wrap items-center justify-between gap-x-4 gap-y-2 rounded-2xl border-2 border-dashed border-plum/40 px-4 py-3 text-sm ${className}`}
    >
      <p className="min-w-0 flex-1 basis-56 text-plum-soft">
        Yanlış bilgi, yazım hatası ya da kırık bağlantı mı gördün?
      </p>
      <Link
        href={href}
        rel="nofollow"
        className="inline-flex min-h-11 items-center rounded-full border-2 border-plum bg-white px-4 font-semibold hover:bg-blush"
      >
        Bildir<span className="sr-only">: bu sayfadaki hatayı bildir</span>
      </Link>
    </aside>
  );
}
