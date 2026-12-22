import { useSyncExternalStore } from "react";
import type { AnketTarafi } from "@/lib/client/anket";
import { istanbulGunu, seriGuncelle, seriOku } from "@/lib/gunun-sorusu";

/**
 * Günün sorusu için tarayıcı tarafı: saat ve localStorage abonelikleri. Sunucu çiziminde ve ilk hydration'da
 * hepsi null döner (statik HTML'de tarihe bağlı içerik yok), mount sonrası gerçek değer gelir.
 * Kişisel veri tutulmaz ve sunucuya gönderilmez: sadece gün numarası, soru id'si, seçilen taraf ve seri uzunluğu.
 */

const OY = "gs:oy";
const SERI = "gs:seri";
const DEGISTI = "gs:degisti";

function saatAboneligi(araMs: number) {
  return (cb: () => void) => {
    const t = setInterval(cb, araMs);
    // Sekme arka plandan dönünce gün dönümünü beklemeden yakala
    document.addEventListener("visibilitychange", cb);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", cb);
    };
  };
}

const dakikada = saatAboneligi(30_000);
const saniyede = saatAboneligi(1_000);
const bugunuOku = () => istanbulGunu(Date.now());
const saniyeyiOku = () => Math.floor(Date.now() / 1000) * 1000;
const sunucuda = () => null;

/** İstanbul gün numarası; gece yarısı geçince kendiliğinden güncellenir. */
export function useIstanbulGunu(): number | null {
  return useSyncExternalStore(dakikada, bugunuOku, sunucuda);
}

/** Saniyede bir güncellenen şimdiki zaman (geri sayım için). */
export function useSimdi(): number | null {
  return useSyncExternalStore(saniyede, saniyeyiOku, sunucuda);
}

function depoAboneligi(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(DEGISTI, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(DEGISTI, cb);
  };
}

function oku(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function yaz(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* depolama kapalı: oy yine sayılır, sadece hatırlanmaz */
  }
  window.dispatchEvent(new Event(DEGISTI));
}

/** Ham depo değerleri (string olduğu için useSyncExternalStore anlık görüntüsü kararlıdır). */
export function useGununSorusuDeposu(): { oy: string | null; seri: string | null } | null {
  const oy = useSyncExternalStore(depoAboneligi, () => oku(OY) ?? "", sunucuda);
  const seri = useSyncExternalStore(depoAboneligi, () => oku(SERI) ?? "", sunucuda);
  if (oy === null || seri === null) return null;
  return { oy: oy || null, seri: seri || null };
}

type GununOyu = { gun: number; id: string; choice: AnketTarafi };

export function oyOku(raw: string | null): GununOyu | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as Partial<GununOyu>;
    if (!Number.isInteger(v.gun) || typeof v.id !== "string" || (v.choice !== "a" && v.choice !== "b")) return null;
    return { gun: v.gun as number, id: v.id, choice: v.choice };
  } catch {
    return null;
  }
}

/** Bugünün oyunu kaydeder ve seriyi günceller (aynı gün fikir değiştirmek seriyi etkilemez). */
export function gununOyunuKaydet(oy: GununOyu) {
  const seri = seriGuncelle(seriOku(oku(SERI)), oy.gun);
  yaz(SERI, JSON.stringify(seri));
  yaz(OY, JSON.stringify(oy));
}
