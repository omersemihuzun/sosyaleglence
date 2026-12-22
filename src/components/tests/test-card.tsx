import Link from "next/link";
import { kategoriler, tahminiDakika } from "@/lib/test-meta";
import type { Test } from "@/lib/types";

export function TestCard({ test, tilt = 0 }: { test: Test; tilt?: number }) {
  const kategori = kategoriler[test.category];
  return (
    <Link
      href={`/testler/${test.slug}`}
      className="sticker sticker-press group flex h-full flex-col bg-white p-5"
      style={{ rotate: `${tilt}deg` }}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          aria-hidden
          className="grid size-14 shrink-0 place-items-center rounded-2xl border-2 border-plum text-3xl"
          style={{ background: test.color }}
        >
          {test.emoji}
        </span>
        <span className="rounded-full border-2 border-plum bg-paper px-2.5 py-0.5 text-xs font-bold">
          {kategori.label}
        </span>
      </div>
      <h3 className="mt-4 font-display text-xl leading-tight font-bold text-balance">{test.title}</h3>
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
    </Link>
  );
}
