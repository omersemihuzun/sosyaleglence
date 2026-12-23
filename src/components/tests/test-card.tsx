import Link from "next/link";
import { KartEtiketi, YeniRozeti } from "@/components/shared/kart-parcalari";
import { tests } from "@/content/tests";
import { onColor } from "@/lib/color";
import { kategoriler, tahminiDakika, yeniTestler } from "@/lib/test-meta";
import type { Test } from "@/lib/types";

/** "Yeni" rozeti alacak testler: içerik tarihlerinden bir kez hesaplanır, saatten bağımsız. */
const YENI = new Set(yeniTestler(tests).map((t) => t.slug));

export function TestCard({ test, tilt = 0 }: { test: Test; tilt?: number }) {
  const kategori = kategoriler[test.category];
  const yeni = YENI.has(test.slug);
  return (
    <Link
      href={`/testler/${test.slug}`}
      className="sticker sticker-press group flex h-full flex-col overflow-hidden bg-white"
      style={{ rotate: `${tilt}deg` }}
    >
      <div
        className="relative h-28 shrink-0 border-b-2 border-plum"
        style={{ background: onColor(test.color).background }}
      >
        <span className="absolute top-3 left-3">
          <KartEtiketi>{kategori.label}</KartEtiketi>
        </span>
        {yeni && (
          <span className="absolute top-2.5 right-3">
            <YeniRozeti />
          </span>
        )}
        <span
          aria-hidden
          className="absolute right-4 bottom-2 -rotate-[8deg] text-[4.25rem] leading-none drop-shadow-[2px_3px_0_rgb(43_16_48/0.35)] transition-transform duration-150 group-hover:-rotate-[2deg] group-focus-visible:-rotate-[2deg]"
        >
          {test.emoji}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl leading-tight font-bold text-balance">{test.title}</h3>
        <p className="mt-2 flex-1 text-[15px] leading-relaxed text-plum-soft">{test.summary}</p>
        <div className="mt-5 flex items-center justify-between gap-3 border-t-2 border-dashed border-line pt-4">
          <span className="flex flex-wrap gap-1.5 text-xs font-semibold">
            <span className="rounded-full bg-blush px-2.5 py-1 tabular-nums">{test.questions.length} soru</span>
            <span className="rounded-full bg-blush px-2.5 py-1 tabular-nums">{tahminiDakika(test)} dk</span>
            {test.format === "secim" && <span className="rounded-full bg-butter px-2.5 py-1">Seç</span>}
          </span>
          <span className="shrink-0 rounded-full bg-cherry px-4 py-1.5 font-display text-[15px] font-bold text-white transition-colors group-hover:bg-cherry-dark group-focus-visible:bg-cherry-dark">
            Çöz
          </span>
        </div>
      </div>
    </Link>
  );
}
