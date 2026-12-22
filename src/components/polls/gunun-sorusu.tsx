"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Poll } from "@/content/polls";
import { anketOyuGonder, anketSayilari, type AnketSayilari, type AnketTarafi } from "@/lib/client/anket";
import { gununOyunuKaydet, oyOku, useGununSorusuDeposu, useIstanbulGunu, useSimdi } from "@/lib/client/gunun-sorusu";
import { gecerliSeri, gununSorusuIndeksi, seriOku, sureYaz, yeniSoruyaKalanMs } from "@/lib/gunun-sorusu";

/** Gün numarasını "22 Aralık Salı" gibi yazar (gün numarası İstanbul takvimi, UTC ile biçimlenir). */
const tarihYaz = (gun: number) =>
  new Date(gun * 86_400_000).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    weekday: "long",
    timeZone: "UTC",
  });

function GeriSayim() {
  const simdi = useSimdi();
  return (
    <p className="text-sm font-semibold text-plum-soft">
      Yarın yeni soru:{" "}
      <span role="timer" className="font-display tabular-nums">
        {simdi === null ? "--:--:--" : sureYaz(yeniSoruyaKalanMs(simdi))}
      </span>
    </p>
  );
}

function GununSorusuIskelet() {
  return <div className="sticker h-96 bg-white" aria-busy="true" aria-label="Günün sorusu yükleniyor" />;
}

/**
 * Günün sorusu: İstanbul tarihine göre seçilen tek bir "Bunu mu O mu?" sorusu. Oy verince dağılım görünür,
 * seri (streak) güncellenir ve paylaşım düğmesi açılır. Soru seçimi yalnızca tarayıcıda yapılır.
 */
export function GununSorusu({ polls, shareUrl }: { polls: Poll[]; shareUrl: string }) {
  const gun = useIstanbulGunu();
  const depo = useGununSorusuDeposu();
  const [sonuc, setSonuc] = useState<{ id: string; counts: AnketSayilari | null } | null>(null);
  const [busy, setBusy] = useState(false);
  const [durum, setDurum] = useState<string | null>(null);

  const poll = gun === null ? null : polls[gununSorusuIndeksi(gun, polls.length)];
  const kayit = oyOku(depo?.oy ?? null);
  const choice: AnketTarafi | null = poll && kayit && kayit.gun === gun && kayit.id === poll.id ? kayit.choice : null;
  const counts = poll && sonuc?.id === poll.id ? sonuc.counts : null;
  const gerekliSayilar = poll && choice && sonuc?.id !== poll.id ? poll.id : null;

  // Bugün daha önce oy verildiyse (sayfa yenilendi / geri gelindi) dağılımı oy vermeden oku
  useEffect(() => {
    if (!gerekliSayilar) return;
    let iptal = false;
    anketSayilari(gerekliSayilar).then((c) => {
      if (!iptal) setSonuc({ id: gerekliSayilar, counts: c });
    });
    return () => {
      iptal = true;
    };
  }, [gerekliSayilar]);

  if (gun === null || !poll || depo === null) return <GununSorusuIskelet />;

  const seri = gecerliSeri(seriOku(depo.seri), gun);
  const total = counts ? counts.a + counts.b : 0;
  const pctOf = (n: number) => (total ? Math.round((n / total) * 100) : 0);

  async function vote(side: AnketTarafi) {
    if (busy || side === choice || !poll || gun === null) return;
    const degistir = choice !== null;
    const id = poll.id;
    // Önce sonucu "bekleniyor" işaretle: kayıt sonrası ayrıca GET ile okunmasın (POST yanıtı gelecek)
    setSonuc((s) => (s?.id === id ? s : { id, counts: null }));
    gununOyunuKaydet({ gun, id: poll.id, choice: side });
    setBusy(true);
    setDurum(null);
    const yeni = await anketOyuGonder(poll.id, side, degistir);
    setSonuc({ id: poll.id, counts: yeni });
    setBusy(false);
  }

  async function paylas() {
    if (!poll || !choice) return;
    const secim = choice === "a" ? `${poll.aEmoji} ${poll.a}` : `${poll.bEmoji} ${poll.b}`;
    const text = `Günün sorusunda ben “${secim}” seçeneğini seçtim, sen?`;
    try {
      if (navigator.share) {
        await navigator.share({ text, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${shareUrl}`);
      setDurum("Paylaşım metni kopyalandı.");
    } catch (e) {
      if ((e as Error).name !== "AbortError") setDurum(`${text} ${shareUrl}`);
    }
  }

  return (
    <div className="sticker bg-white p-5 sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-display text-lg font-bold">
          <span aria-hidden>📅 </span>
          {tarihYaz(gun)}
        </p>
        {seri >= 2 ? (
          <p className="rounded-full border-2 border-plum bg-butter px-3 py-1 font-display font-bold">
            <span aria-hidden>🔥 </span>
            {seri} gündür üst üste
          </p>
        ) : null}
      </div>
      <h2 className="mt-3 font-display text-2xl font-extrabold text-balance sm:text-3xl">
        {poll.a} <span className="font-semibold text-plum-soft">ya da</span> {poll.b}?
      </h2>

      <div className="relative mt-5 grid gap-4 sm:grid-cols-2 sm:gap-6" aria-live="polite">
        {(["a", "b"] as const).map((side, idx) => {
          const label = side === "a" ? poll.a : poll.b;
          const emoji = side === "a" ? poll.aEmoji : poll.bEmoji;
          const p = counts ? pctOf(counts[side]) : 0;
          const mine = choice === side;
          return (
            <button
              key={side}
              type="button"
              onClick={() => vote(side)}
              disabled={busy}
              aria-pressed={mine}
              className={`sticker sticker-press relative flex min-h-40 flex-col items-center justify-center overflow-hidden px-5 py-6 text-center sm:min-h-56 ${
                mine ? "bg-butter" : "bg-paper"
              }`}
              style={{ rotate: `${idx === 0 ? -0.8 : 0.8}deg` }}
            >
              {counts && (
                <span
                  aria-hidden
                  className="animate-bar absolute inset-y-0 left-0 bg-blush/70"
                  style={{ width: `${p}%` }}
                />
              )}
              <span aria-hidden className="relative text-6xl leading-none">
                {emoji}
              </span>
              <span className="relative mt-4 font-display text-xl leading-tight font-bold text-balance sm:text-2xl">
                {label}
              </span>
              {counts && <span className="relative mt-3 font-display text-3xl font-extrabold tabular-nums">%{p}</span>}
              {mine && <span className="relative mt-1 text-xs font-bold text-plum">Senin seçimin</span>}
            </button>
          );
        })}
      </div>

      <div className="mt-6 flex flex-col items-center gap-3 text-center">
        {choice ? (
          <>
            {counts ? (
              <p className="text-plum-soft">
                {total.toLocaleString("tr-TR")} oy.{" "}
                {pctOf(counts[choice]) >= 50 ? "Çoğunluk seninle." : "Azınlıktasın, ama haklı olabilirsin."}
              </p>
            ) : null}
            <p className="font-display font-bold">
              {seri >= 2
                ? `Serin ${seri} gün oldu. Yarın gel, ateşi söndürme!`
                : "Seri başladı! Yarın yeni soruya oy verirsen serin büyür."}
            </p>
            <p className="text-xs text-plum-soft">Fikrin mi değişti? Öbür tarafa dokun.</p>
            <div className="flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={paylas}
                className="sticker sticker-press min-h-11 bg-cherry px-6 py-3 font-display text-lg font-bold text-white"
              >
                Seçimimi paylaş
              </button>
              <Link
                href="/bunu-mu-o-mu"
                className="sticker sticker-press min-h-11 bg-white px-6 py-3 font-display text-lg font-bold"
              >
                Daha fazla soru
              </Link>
            </div>
            <p className="min-h-5 text-sm break-words text-plum-soft" role="status">
              {durum}
            </p>
          </>
        ) : (
          <p className="text-plum-soft">Birini seç, herkesin ne dediğini anında gör.</p>
        )}
        <GeriSayim />
      </div>
    </div>
  );
}
