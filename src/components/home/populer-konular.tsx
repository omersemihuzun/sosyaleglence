import Link from "next/link";

const KONULAR = [
  { ad: "Kıskançlık", href: "/testler/kiskanclik-testi" },
  { ad: "Red flag", href: "/testler/red-flag-testi" },
  { ad: "Mağara adamı", href: "/testler/magara-adami-testi" },
  { ad: "Situationship", href: "/testler/situationship-testi" },
  { ad: "Burç uyumu", href: "/burclar" },
  { ad: "Hediye", href: "/hediye" },
  { ad: "Sevgililer Günü", href: "/sevgililer-gunu" },
];

/** Hero'daki çıkartma stili konu çipleri: sık aranan konulara tek dokunuşla gidiş. */
export function PopulerKonular() {
  return (
    <nav aria-labelledby="populer-konular" className="lg:mt-8">
      <p id="populer-konular" className="text-sm font-semibold text-plum-soft">
        Popüler konular
      </p>
      <ul className="mt-2.5 flex flex-wrap gap-2">
        {KONULAR.map((k, i) => (
          <li key={k.href} style={{ rotate: `${i % 2 ? 1.2 : -1}deg` }}>
            <Link
              href={k.href}
              className="sticker-press inline-flex min-h-11 items-center rounded-full border-2 border-plum bg-white px-4 text-[15px] font-semibold shadow-[2px_3px_0_0_var(--color-plum)] transition-[transform,box-shadow,background-color] hover:bg-butter"
            >
              {k.ad}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
