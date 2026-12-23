import type { ReactNode } from "react";
import { articles } from "@/content/articles";
import { tests } from "@/content/tests";

const AYLAR = ["Oca", "Şub", "Mar", "Nis", "May", "Haz", "Tem", "Ağu", "Eyl", "Eki", "Kas", "Ara"];

/** İçerikteki en yeni `updated` tarihi (rehber yazıları). YYYY-MM-DD dizgileri sözlük sırasıyla da doğru sıralanır. */
function sonGuncelleme() {
  const iso = articles.reduce((enYeni, a) => (a.updated > enYeni ? a.updated : enYeni), "");
  const [, ay, gun] = iso.split("-").map(Number);
  return { iso, metin: `${gun} ${AYLAR[ay - 1]}` };
}

/** Dar ekranda 2×2 (sağ sütunda ayraç), geniş ekranda içeriğe göre genişleyen tek satır (ilk hariç hepsinde ayraç) */
const HUCRE = [
  "pr-4",
  "border-l-2 border-plum/25 pl-4 sm:pr-4",
  "pr-4 sm:border-l-2 sm:border-plum/25 sm:pl-4",
  "border-l-2 border-plum/25 pl-4",
];

/**
 * Ana sayfa rakam şeridi: koddaki içerikten sayılan gerçek rakamlar ve içeriğin en son güncellendiği gün.
 * Uydurma kullanıcı sayısı yok; tarih içerikten okunur (istek zamanı kullanılmaz).
 */
export function RakamSeridi() {
  const soru = tests.reduce((n, t) => n + t.questions.length, 0);
  const guncelleme = sonGuncelleme();
  const rakamlar: { ad: string; deger: ReactNode; vurgu?: boolean }[] = [
    { ad: "test", deger: tests.length },
    { ad: "soru", deger: soru },
    { ad: "rehber yazısı", deger: articles.length },
    { ad: "Son güncelleme", deger: <time dateTime={guncelleme.iso}>{guncelleme.metin}</time>, vurgu: true },
  ];

  return (
    <dl className="mt-10 grid max-w-xl grid-cols-2 gap-y-5 border-y-2 border-plum py-4 sm:flex sm:justify-between">
      {rakamlar.map((r, i) => (
        <div key={r.ad} className={`flex flex-col-reverse ${HUCRE[i]}`}>
          <dt className="mt-1.5 text-[11px] leading-tight font-bold tracking-[0.08em] text-plum-soft uppercase">
            {r.ad}
          </dt>
          <dd
            className={`font-display text-4xl leading-none font-extrabold whitespace-nowrap tabular-nums ${r.vurgu ? "text-cherry" : ""}`}
          >
            {r.deger}
          </dd>
        </div>
      ))}
    </dl>
  );
}
