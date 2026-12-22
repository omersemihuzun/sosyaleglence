"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { SiradakiAday } from "@/content/siradaki-testler";

/** Bu tarayıcıdan oy verilen aday kimlikleri (aday başına tek oy) */
const DEPO = "oneri:oylar";
const OLAY = "oneri-oylar";

function okuHam(): string {
  try {
    return localStorage.getItem(DEPO) ?? "[]";
  } catch {
    return "[]";
  }
}

function abone(cb: () => void) {
  window.addEventListener(OLAY, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(OLAY, cb);
    window.removeEventListener("storage", cb);
  };
}

function cozumle(ham: string): Set<string> {
  try {
    const v: unknown = JSON.parse(ham);
    return new Set(Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
  } catch {
    return new Set();
  }
}

function oyKaydet(id: string) {
  try {
    const s = cozumle(okuHam());
    s.add(id);
    localStorage.setItem(DEPO, JSON.stringify([...s]));
  } catch {
    /* depolama kapalı: oy yine sayıldı, yalnızca bu tarayıcı hatırlamaz */
  }
  window.dispatchEvent(new Event(OLAY));
}

type Oylar = Record<string, number>;

/**
 * "Sıradaki test hangisi olsun?" oylaması. Aday listesi sunucuda da çizilir (statik HTML'de görünür),
 * sayılar ve "oy verdin" durumu yalnızca tarayıcıda gelir.
 */
export function SiradakiOylama({ adaylar }: { adaylar: SiradakiAday[] }) {
  const ham = useSyncExternalStore(abone, okuHam, () => "[]");
  const verilen = useMemo(() => cozumle(ham), [ham]);
  const [oylar, setOylar] = useState<Oylar | null>(null);
  const [bekleyen, setBekleyen] = useState<string | null>(null);
  const [mesaj, setMesaj] = useState("");

  useEffect(() => {
    let iptal = false;
    fetch("/api/oneri/oy")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { enabled?: boolean; oylar?: Oylar } | null) => {
        if (!iptal && d?.enabled && d.oylar) setOylar(d.oylar);
      })
      .catch(() => {});
    return () => {
      iptal = true;
    };
  }, []);

  async function oyVer(aday: SiradakiAday) {
    if (bekleyen || verilen.has(aday.id)) return;
    setBekleyen(aday.id);
    setMesaj("");
    try {
      const res = await fetch("/api/oneri/oy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: aday.id }),
      });
      const d = (await res.json().catch(() => null)) as { enabled?: boolean; oylar?: Oylar } | null;
      if (res.ok && d?.enabled && d.oylar) {
        setOylar(d.oylar);
        oyKaydet(aday.id);
        setMesaj(`Oyun alındı: ${aday.baslik}`);
      } else if (res.status === 429) {
        setMesaj("Çok hızlı oy verdin. Bir dakika sonra tekrar dene.");
      } else {
        setMesaj("Oylar şu an kaydedilemiyor. Biraz sonra tekrar dener misin?");
      }
    } catch {
      setMesaj("Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.");
    }
    setBekleyen(null);
  }

  const toplam = oylar ? Object.values(oylar).reduce((a, b) => a + b, 0) : 0;

  return (
    <div>
      <ul className="grid gap-3">
        {adaylar.map((a) => {
          const sayi = oylar?.[a.id] ?? 0;
          const yuzde = toplam ? Math.round((sayi / toplam) * 100) : 0;
          const verdi = verilen.has(a.id);
          return (
            <li key={a.id} className="relative overflow-hidden rounded-xl border-2 border-plum bg-white">
              {oylar && toplam > 0 && (
                <span
                  aria-hidden
                  className="animate-bar absolute inset-y-0 left-0 bg-blush/70"
                  style={{ width: `${yuzde}%` }}
                />
              )}
              <div className="relative flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                <span aria-hidden className="text-3xl">
                  {a.emoji}
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-lg font-bold">{a.baslik}</h3>
                  <p className="text-sm text-plum-soft">{a.aciklama}</p>
                  {oylar && (
                    <p className="mt-1 text-sm font-semibold">
                      %{yuzde} <span className="font-normal text-plum-soft">({sayi} oy)</span>
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => oyVer(a)}
                  disabled={verdi || bekleyen !== null}
                  aria-label={verdi ? `${a.baslik}: oy verdin` : `${a.baslik} için oy ver`}
                  className={`btn sticker shrink-0 ${verdi ? "bg-butter text-plum" : "btn-primary sticker-press"} disabled:cursor-default`}
                >
                  {verdi ? "Oy verdin ✓" : bekleyen === a.id ? "Gönderiliyor…" : "Oy ver"}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      <p className="mt-3 min-h-5 text-sm font-semibold" role="status">
        {mesaj}
      </p>
      {oylar && (
        <p className="text-sm text-plum-soft">
          Toplam {toplam} oy. Her başlığa bir kez oy verebilirsin; istersen birden fazlasını seçebilirsin.
        </p>
      )}
    </div>
  );
}
