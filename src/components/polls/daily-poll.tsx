"use client";

import Link from "next/link";
import type { Poll } from "@/content/polls";
import { oyOku, useGununSorusuDeposu, useIstanbulGunu } from "@/lib/client/gunun-sorusu";
import { gecerliSeri, gununSorusuIndeksi, seriOku } from "@/lib/gunun-sorusu";

/**
 * Ana sayfadaki günün sorusu kartı: /gunun-sorusu ile aynı soruyu (İstanbul tarihine göre) gösterir.
 * Tarih sadece tarayıcıda okunur (statik üretimde şimdiki zaman kullanılamaz). Sunucu çiziminde
 * ve ilk hydration'da nötr bir yer tutucu görünür, ardından günün sorusu ve varsa seri gelir.
 */
export function DailyPoll({ polls }: { polls: Poll[] }) {
  const day = useIstanbulGunu();
  const depo = useGununSorusuDeposu();
  const poll = day === null ? null : polls[gununSorusuIndeksi(day, polls.length)];
  const kayit = oyOku(depo?.oy ?? null);
  const oyVerdi = !!poll && kayit?.gun === day && kayit.id === poll.id;
  const seri = day === null || !depo ? 0 : gecerliSeri(seriOku(depo.seri), day);

  return (
    <Link
      href="/gunun-sorusu"
      className="sticker sticker-press flex flex-col items-start gap-4 bg-plum p-6 text-paper sm:flex-row sm:items-center sm:justify-between sm:p-8"
    >
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-paper/80">
          {poll ? "Günün sorusu" : "Bunu mu, o mu?"}
          {seri >= 2 && (
            <span className="rounded-full bg-butter px-2.5 py-0.5 font-display font-bold text-plum">
              <span aria-hidden>🔥 </span>
              {seri} gündür üst üste
            </span>
          )}
        </span>
        <span className="mt-1 block font-display text-3xl font-extrabold text-balance break-words sm:text-4xl">
          {poll ? (
            // "mı/mi" eki her seçeneğe uymadığı için "ya da" ile ayrılıyor
            <>
              <span aria-hidden>{poll.aEmoji} </span>
              {poll.a}
              <span className="mx-2 text-xl font-semibold text-paper/70">ya da</span>
              <span aria-hidden>{poll.bEmoji} </span>
              {poll.b}
            </>
          ) : (
            "İkisinden birini seç"
          )}
        </span>
        <span className="mt-1 block text-paper/80">
          {oyVerdi
            ? "Bugünkü oyunu verdin. Sonuçlara bak, yarın yeni soru."
            : "Birini seç, herkesin ne seçtiğini anında gör."}
        </span>
      </span>
      <span className="shrink-0 rounded-full border-2 border-paper bg-cherry px-5 py-2.5 font-display font-bold">
        {oyVerdi ? "Sonuçlar" : "Oyla"}
      </span>
    </Link>
  );
}
