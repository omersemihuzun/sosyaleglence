"use client";

import { useGununSorusuDeposu, useIstanbulGunu } from "@/lib/client/gunun-sorusu";
import { gecerliSeri, seriOku } from "@/lib/gunun-sorusu";
import { cozumYuzdesi } from "@/lib/sonuclarim";

/**
 * Profil tarzı özet satırı: kaç test çözüldü, tüm testlerin yüzde kaçı, günün sorusu serisi sürüyorsa kaç gün.
 * Hepsi tarayıcıdaki kayıtlardan; sunucu çiziminde ve ilk karede seri bilinmez, mount sonrası gelir.
 */
export function SonucIstatistikleri({ cozulen, toplam }: { cozulen: number; toplam: number }) {
  const gun = useIstanbulGunu();
  const depo = useGununSorusuDeposu();
  const seri = gun === null || !depo ? 0 : gecerliSeri(seriOku(depo.seri), gun);
  const yuzde = cozumYuzdesi(cozulen, toplam);

  if (cozulen === 0 && seri === 0) return null;

  return (
    <dl
      aria-label="Özetin"
      className={`sticker grid divide-x-2 divide-dashed divide-line bg-white ${seri > 0 ? "grid-cols-3" : "grid-cols-2"}`}
    >
      <div className="flex flex-col-reverse justify-end gap-1 px-3 py-4 sm:px-6 sm:py-5">
        <dt className="text-sm leading-snug font-semibold text-plum-soft">çözülen test</dt>
        <dd className="font-display text-4xl leading-none font-extrabold tabular-nums sm:text-5xl">{cozulen}</dd>
      </div>
      <div className="flex flex-col-reverse justify-end gap-1 px-3 py-4 sm:px-6 sm:py-5">
        <dt className="text-sm leading-snug font-semibold text-plum-soft">
          {toplam} testin
          <span aria-hidden className="mt-2 block h-2 overflow-hidden rounded-full border border-plum bg-blush">
            <span className="block h-full bg-cherry" style={{ width: `${yuzde}%` }} />
          </span>
        </dt>
        <dd className="font-display text-4xl leading-none font-extrabold tabular-nums sm:text-5xl">%{yuzde}</dd>
      </div>
      {seri > 0 && (
        <div className="flex flex-col-reverse justify-end gap-1 px-3 py-4 sm:px-6 sm:py-5">
          <dt className="text-sm leading-snug font-semibold text-plum-soft">günün sorusu serisi</dt>
          <dd className="font-display text-4xl leading-none font-extrabold tabular-nums sm:text-5xl">
            {seri}
            <span className="ml-1 text-lg font-bold">gün</span>
          </dd>
        </div>
      )}
    </dl>
  );
}
