"use client";

import type { Poll } from "@/content/polls";
import { useIstanbulGunu } from "@/lib/client/gunun-sorusu";
import { GORSEL_OLCU, gunEtiketi, gununAnketi, gununSorusuGorseli } from "@/lib/sosyal-kart";
import { gununSorusuMetni } from "@/lib/sosyal-metin";
import { AciklamaKutusu, GorselKarti } from "./kit-parcalari";

const GUN_SAYISI = 8;

/**
 * Bugün ve sonraki 7 günün sorusu: gönderi + story görseli ve açıklama metni. Gün İstanbul takvimine göre yalnızca
 * tarayıcıda (mount sonrası) hesaplanır; sunucu HTML'i tarihe bağlı içerik taşımaz, hydration farkı oluşmaz.
 */
export function GunlukKartlar({ polls }: { polls: Poll[] }) {
  const bugun = useIstanbulGunu();

  if (bugun === null) {
    return <div className="sticker h-96 bg-white" aria-busy="true" aria-label="Günlük kartlar hazırlanıyor" />;
  }

  return (
    <ol className="space-y-10">
      {Array.from({ length: GUN_SAYISI }, (_, i) => bugun + i).map((gun, i) => {
        const poll = gununAnketi(polls, gun);
        const gonderi = gununSorusuGorseli(gun, "gonderi");
        const story = gununSorusuGorseli(gun, "story");
        return (
          <li key={gun} className="sticker rounded-2xl bg-white p-4 sm:p-6">
            <h3 className="font-display text-2xl font-bold">
              {i === 0 ? "Bugün" : i === 1 ? "Yarın" : `${i} gün sonra`}{" "}
              <span className="text-plum-soft">· {gunEtiketi(gun)}</span>
            </h3>
            <p className="mt-1 text-plum-soft">
              {poll.aEmoji} {poll.a} <span className="font-semibold">ya da</span> {poll.bEmoji} {poll.b}
            </p>
            <div className="mt-5 grid gap-6 md:grid-cols-[1fr_0.72fr_1.3fr]">
              <GorselKarti
                {...gonderi}
                etiket="Gönderi · 1080×1350"
                genislik={GORSEL_OLCU.gonderi.width}
                yukseklik={GORSEL_OLCU.gonderi.height}
              />
              <GorselKarti
                {...story}
                etiket="Story · 1080×1920"
                genislik={GORSEL_OLCU.story.width}
                yukseklik={GORSEL_OLCU.story.height}
              />
              <AciklamaKutusu metin={gununSorusuMetni(poll)} />
            </div>
          </li>
        );
      })}
    </ol>
  );
}
