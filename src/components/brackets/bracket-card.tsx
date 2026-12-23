import Link from "next/link";
import type { Bracket } from "@/lib/bracket-types";
import { hasPhotos, ItemVisual } from "@/components/brackets/item-visual";
import { KartEtiketi } from "@/components/shared/kart-parcalari";

export function BracketCard({ bracket, tilt = 0 }: { bracket: Bracket; tilt?: number }) {
  const photos = hasPhotos(bracket);
  // Kapakta fotoğraflı ilk iki seçeneği göster
  const preview = photos ? bracket.items.filter((i) => i.image).slice(0, 2) : bracket.items.slice(0, 2);
  return (
    <Link
      href={`/eleme/${bracket.slug}`}
      className="sticker sticker-press group relative flex h-full flex-col overflow-hidden bg-white"
      style={{ rotate: `${tilt}deg` }}
    >
      {photos ? (
        <div className="relative grid h-36 grid-cols-2 border-b-2 border-plum" aria-hidden>
          <ItemVisual item={preview[0]} className="size-full border-r-2 border-plum" thumb />
          <ItemVisual item={preview[1]} className="size-full" thumb />
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-6 rounded-full border-2 border-plum bg-cherry px-2.5 py-1 font-display text-sm font-extrabold text-white">
            VS
          </span>
        </div>
      ) : (
        <div
          className="relative flex items-center justify-center gap-2 border-b-2 border-plum px-4 pt-11 pb-5"
          style={{ background: bracket.color }}
        >
          <span aria-hidden className="grid size-12 place-items-center rounded-xl bg-white/90 text-2xl">
            {preview[0].emoji}
          </span>
          <span aria-hidden className="rounded-full bg-plum px-2 py-0.5 font-display text-sm font-extrabold text-paper">
            VS
          </span>
          <span aria-hidden className="grid size-12 place-items-center rounded-xl bg-white/90 text-2xl">
            {preview[1].emoji}
          </span>
        </div>
      )}
      <span className="absolute top-3 left-3">
        <KartEtiketi>{bracket.items.length} seçenek</KartEtiketi>
      </span>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl leading-tight font-bold">
          <span aria-hidden>{bracket.emoji} </span>
          {bracket.title}
        </h3>
        <p className="mt-2 flex-1 text-[15px] leading-relaxed text-plum-soft">{bracket.summary}</p>
        <div className="mt-5 flex items-center justify-between gap-3 border-t-2 border-dashed border-line pt-4">
          <span className="rounded-full bg-blush px-2.5 py-1 text-xs font-semibold tabular-nums">
            {Math.log2(bracket.items.length)} tur, tek şampiyon
          </span>
          <span className="shrink-0 rounded-full bg-cherry px-4 py-1.5 font-display text-[15px] font-bold text-white transition-colors group-hover:bg-cherry-dark group-focus-visible:bg-cherry-dark">
            Oyna
          </span>
        </div>
      </div>
    </Link>
  );
}
