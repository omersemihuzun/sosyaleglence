"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { tercihAbone, tercihOku } from "@/lib/client/cerez";
import { ADSENSE_CLIENT, reklamSlotu, type ReklamYeri } from "@/lib/reklam";

declare global {
  interface Window {
    adsbygoogle?: unknown[];
  }
}

const reklamOnayli = () => tercihOku()?.reklam === true;

/**
 * AdSense reklam birimi. Yalnızca NEXT_PUBLIC_ADSENSE_CLIENT + slot tanımlıysa VE ziyaretçi reklam
 * çerezlerine onay verdiyse çizilir. Sunucu çıktısında hiçbir zaman yoktur (onay tarayıcıda okunur),
 * bu yüzden değişkenler tanımlı değilken sayfa HTML'i birebir aynıdır.
 * Yer ayrıldığında reklam dolana kadar sabit bir min-yükseklik tutulur; reklam gelince sayfa kaymaz.
 */
export function ReklamAlani({ slot, className = "" }: { slot: ReklamYeri; className?: string }) {
  const slotId = reklamSlotu(slot);
  const onay = useSyncExternalStore(tercihAbone, reklamOnayli, () => false);
  const ins = useRef<HTMLModElement>(null);

  const aktif = Boolean(ADSENSE_CLIENT && slotId && onay);

  useEffect(() => {
    if (!aktif || !ins.current || ins.current.dataset.adsbygoogleStatus) return;
    try {
      (window.adsbygoogle = window.adsbygoogle ?? []).push({});
    } catch {
      /* reklam engelleyici vb.: alan boş kalır */
    }
  }, [aktif]);

  if (!aktif) return null;

  return (
    <aside aria-label="Reklam" className={`my-10 ${className}`}>
      <p className="text-center text-xs font-semibold tracking-wide text-plum-soft uppercase">Reklam</p>
      <ins
        ref={ins}
        className="adsbygoogle mt-1 block min-h-[280px] w-full"
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={slotId}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
