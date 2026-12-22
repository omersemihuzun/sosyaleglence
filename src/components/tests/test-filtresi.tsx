"use client";

import { useState, type ReactNode } from "react";

type Secenek = { id: string; label: string; sayi: number };

/**
 * Test listesi için kategori süzgeci. Kartlar sunucuda çizilir ve statik HTML'de hepsi görünür;
 * süzgeç yalnızca sarmalayıcının `data-filtre` değerini değiştirir, gizleme CSS ile yapılır (globals.css).
 */
export function TestFiltresi({ secenekler, children }: { secenekler: Secenek[]; children: ReactNode }) {
  const toplam = secenekler.reduce((n, s) => n + s.sayi, 0);
  const [secili, setSecili] = useState("hepsi");
  const tumu: Secenek = { id: "hepsi", label: "Hepsi", sayi: toplam };
  const gorunen = secili === "hepsi" ? toplam : (secenekler.find((s) => s.id === secili)?.sayi ?? toplam);

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <div role="group" aria-label="Kategoriye göre süz" className="flex flex-wrap gap-2">
          {[tumu, ...secenekler].map((s) => {
            const aktif = secili === s.id;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={aktif}
                onClick={() => setSecili(s.id)}
                className={`inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-plum px-4 font-display text-[15px] font-bold transition-colors ${
                  aktif ? "bg-plum text-paper" : "bg-white hover:bg-blush"
                }`}
              >
                {s.label}
                <span
                  className={`rounded-full px-1.5 text-xs tabular-nums ${aktif ? "bg-paper text-plum" : "bg-blush"}`}
                >
                  {s.sayi}
                </span>
              </button>
            );
          })}
        </div>
        <p aria-live="polite" className="text-sm font-semibold text-plum-soft">
          {gorunen} test gösteriliyor
        </p>
      </div>
      <div data-filtre={secili}>{children}</div>
    </>
  );
}
