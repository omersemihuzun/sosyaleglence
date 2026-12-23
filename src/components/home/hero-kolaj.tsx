import Image from "next/image";
import Link from "next/link";
import { getTest } from "@/content/tests";
import type { Test } from "@/lib/types";

/** Kolajdaki üç popüler test ve kartların duruşu (soldan sağa; sağdaki en üstte). */
const KARTLAR = [
  { slug: "red-flag-testi", konum: "left-0 top-3 -rotate-4" },
  { slug: "situationship-testi", konum: "left-1/2 top-0 -translate-x-1/2 rotate-2" },
  { slug: "magara-adami-testi", konum: "right-0 top-5 rotate-5" },
];

/**
 * Hero sağ sütununda canlı soru kartının arkasından taşan, hafif döndürülmüş üç paylaşım kartı.
 * Görseller testlerin derlemede üretilen OG kartları (1200×630). Yalnızca geniş ekranda görünür:
 * hepsi `lazy` ve önceden yükleme yok, böylece mobilde (display:none) hiç indirilmez; LCP öğesi başlık metnidir.
 */
export function HeroKolaj() {
  const kartlar = KARTLAR.flatMap((k) => {
    const test = getTest(k.slug);
    return test ? [{ ...k, test }] : [];
  });
  return (
    <ul aria-label="Popüler testler" className="absolute inset-x-[-0.75rem] top-0 hidden h-40 lg:block">
      {kartlar.map(({ test, konum }: { test: Test; konum: string }) => (
        <li key={test.slug} className={`absolute w-[43%] ${konum}`}>
          <Link
            href={`/testler/${test.slug}`}
            className="block overflow-hidden rounded-xl border-2 border-plum bg-white shadow-sticker transition-transform hover:-translate-y-1.5"
          >
            <Image
              src={`/testler/${test.slug}/opengraph-image`}
              alt={test.title}
              width={1200}
              height={630}
              sizes="270px"
              className="block h-auto w-full"
            />
          </Link>
        </li>
      ))}
    </ul>
  );
}
