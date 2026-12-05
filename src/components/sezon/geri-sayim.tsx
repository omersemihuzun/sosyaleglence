"use client";

import { useSyncExternalStore } from "react";

const GUN = 86_400_000;

/**
 * Bir sonraki 14 Şubat'a kalan gün (bugün 14 Şubat ise 0). Yerel takvim günleriyle hesaplanır;
 * Date.UTC ile karşılaştırıldığı için yaz saati geçişi bir günü kaydırmaz.
 */
function kalanGun(): number {
  const simdi = new Date();
  const y = simdi.getFullYear();
  const bugun = Date.UTC(y, simdi.getMonth(), simdi.getDate());
  let hedef = Date.UTC(y, 1, 14);
  if (hedef < bugun) hedef = Date.UTC(y + 1, 1, 14);
  return Math.round((hedef - bugun) / GUN);
}

const subscribe = () => () => {};

/**
 * "14 Şubat'a X gün kaldı" rozeti. Tarih sadece tarayıcıda okunur: statik üretimde ve ilk hydration'da
 * sabit bir metin görünür, ardından gerçek sayı gelir.
 */
export function SevgililerGeriSayim() {
  const gun = useSyncExternalStore(subscribe, kalanGun, () => null);
  const metin =
    gun === null
      ? "14 Şubat yaklaşıyor"
      : gun === 0
        ? "Sevgililer Günü bugün!"
        : gun === 1
          ? "14 Şubat yarın!"
          : `14 Şubat'a ${gun} gün kaldı`;
  return (
    <p className="sticker inline-flex max-w-full items-center gap-2 bg-butter px-4 py-2 font-display text-lg font-bold">
      <span aria-hidden>⏳</span>
      <span>{metin}</span>
    </p>
  );
}
