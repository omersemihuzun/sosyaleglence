import Link from "next/link";

/**
 * "Sıradaki testi sen seç" çağrısı: eğik, sarı zeminli kart. Rozet yalnızca doğru olanı söyler
 * (oylama açık); yayın sıklığı vaadi yok.
 */
export function ToplulukCagrisi() {
  return (
    <aside aria-labelledby="topluluk-baslik" className="mx-auto mt-16 max-w-6xl px-4 sm:mt-20 sm:px-6">
      <div className="relative mx-auto max-w-3xl -rotate-[1.5deg]">
        <span className="absolute -top-3.5 left-6 z-10 rotate-2 rounded-md bg-plum px-3 py-1 text-xs font-bold tracking-[0.08em] text-paper uppercase">
          Oylama açık
        </span>
        <div className="sticker flex flex-col gap-5 bg-butter p-6 pt-8 sm:flex-row sm:items-center sm:justify-between sm:p-8 sm:pt-9">
          <div>
            <h2 id="topluluk-baslik" className="font-display text-3xl leading-tight font-extrabold sm:text-4xl">
              Sıradaki testi sen seç
            </h2>
            <p className="mt-2 max-w-md leading-relaxed">
              Hazırlamayı düşündüğümüz testlere oy ver ya da aklındaki fikri yaz. En çok oy alanı önce hazırlıyoruz.
            </p>
          </div>
          <Link href="/oneri" className="sticker sticker-press btn btn-primary shrink-0 self-start sm:self-auto">
            Oy ver, fikir öner
          </Link>
        </div>
      </div>
    </aside>
  );
}
