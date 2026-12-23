"use client";

import Link from "next/link";
import { useState } from "react";
import { SonucIstatistikleri } from "@/components/sonuclarim/istatistik";
import { onerileriSec, SONUC_ONEKI, sonuclariCoz, type CozulenTest, type KatalogTest } from "@/lib/sonuclarim";

function oku(katalog: KatalogTest[]): CozulenTest[] {
  try {
    const kayitlar: [string, string | null][] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k?.startsWith(SONUC_ONEKI)) kayitlar.push([k, localStorage.getItem(k)]);
    }
    return sonuclariCoz(kayitlar, katalog);
  } catch {
    return []; // depolama kapalı (gizli sekme vb.)
  }
}

const tarih = (at: number) =>
  new Date(at).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });

/** Bu tarayıcıda çözülen testler. Veri sunucuya gitmez; sadece localStorage okunur. */
export function Sonuclarim({ katalog }: { katalog: KatalogTest[] }) {
  const [cozulen, setCozulen] = useState(() => oku(katalog));
  const [onay, setOnay] = useState(false);
  const oneriler = onerileriSec(katalog, cozulen);

  function temizle() {
    try {
      for (const c of cozulen) localStorage.removeItem(`${SONUC_ONEKI}${c.test.slug}`);
    } catch {
      /* depolama kapalı */
    }
    setCozulen([]);
    setOnay(false);
  }

  return (
    <div className="space-y-12">
      <SonucIstatistikleri cozulen={cozulen.length} toplam={katalog.length} />
      {cozulen.length === 0 ? (
        <div className="sticker bg-white p-6 sm:p-8" data-bos>
          <p className="font-display text-2xl font-bold">Henüz çözdüğün bir test yok.</p>
          <p className="mt-2 text-plum-soft">
            Bir testi bitirdiğinde sonucun burada saklanır; istediğin zaman geri dönüp bakabilirsin.
          </p>
        </div>
      ) : (
        <section aria-labelledby="cozulenler">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="cozulenler" className="font-display text-2xl font-bold">
              Çözdüğün testler ({cozulen.length})
            </h2>
            {onay ? (
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Silme onayı">
                <span className="text-sm font-semibold">Hepsi silinsin mi?</span>
                <button
                  type="button"
                  onClick={temizle}
                  className="min-h-10 rounded-full border-2 border-plum bg-cherry px-4 font-display font-bold text-white"
                >
                  Evet, sil
                </button>
                <button
                  type="button"
                  onClick={() => setOnay(false)}
                  className="min-h-10 rounded-full border-2 border-plum bg-white px-4 font-display font-bold hover:bg-blush"
                >
                  Vazgeç
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setOnay(true)}
                className="min-h-10 rounded-full border-2 border-plum bg-white px-4 font-display font-bold hover:bg-blush"
              >
                Hepsini temizle
              </button>
            )}
          </div>
          <ul className="mt-5 space-y-3">
            {cozulen.map((c) => (
              <li key={c.test.slug}>
                <Link
                  href={c.href}
                  data-sonuc-kaydi
                  className="sticker sticker-press flex items-center gap-4 bg-white p-4 sm:p-5"
                >
                  <span
                    aria-hidden
                    className="grid size-14 shrink-0 place-items-center rounded-2xl border-2 border-plum text-3xl"
                    style={{ background: c.test.color }}
                  >
                    {c.result.emoji}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-plum-soft">{c.test.title}</span>
                    <span className="block font-display text-xl leading-tight font-bold">{c.result.name}</span>
                    {c.at !== null && <span className="mt-0.5 block text-sm text-plum-soft">{tarih(c.at)}</span>}
                  </span>
                  <span aria-hidden className="font-display text-xl font-bold text-cherry">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-plum-soft">
            Sonuçların yalnızca bu tarayıcıda durur; başka bir cihazda görünmez.
          </p>
        </section>
      )}

      {oneriler.length > 0 && (
        <section aria-labelledby="oneriler">
          <h2 id="oneriler" className="font-display text-2xl font-bold">
            {cozulen.length ? "Henüz çözmediklerin" : "Buradan başlayabilirsin"}
          </h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-3">
            {oneriler.map((t) => (
              <li key={t.slug}>
                <Link
                  href={`/testler/${t.slug}`}
                  data-oneri
                  className="sticker sticker-press flex h-full flex-col bg-white p-5"
                >
                  <span
                    aria-hidden
                    className="grid size-12 place-items-center rounded-xl border-2 border-plum text-2xl"
                    style={{ background: t.color }}
                  >
                    {t.emoji}
                  </span>
                  <span className="mt-3 font-display text-lg leading-tight font-bold">{t.title}</span>
                  <span className="mt-1 flex-1 text-[15px] leading-snug text-plum-soft">{t.summary}</span>
                  <span className="mt-3 text-sm font-semibold">{t.questions} soru</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
