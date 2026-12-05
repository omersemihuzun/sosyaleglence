import { TERCIH_ANAHTARI, tercihCoz, tercihYaz, type Tercih } from "@/lib/cerez-tercihi";

/**
 * Çerez tercihinin tarayıcıdaki deposu. Çerez penceresi yazar, reklam alanları okur.
 * Depolama kapalıysa (gizli mod vb.) tercih bu sayfa oturumunda bellekte kalır.
 */

const DEGISTI = "cerez-tercihi-degisti";
let bellek: Tercih | null = null;

export function tercihOku(): Tercih | null {
  try {
    return tercihCoz(localStorage.getItem(TERCIH_ANAHTARI)) ?? bellek;
  } catch {
    return bellek;
  }
}

export function tercihKaydet(t: Tercih) {
  bellek = t;
  try {
    localStorage.setItem(TERCIH_ANAHTARI, tercihYaz(t));
  } catch {
    /* depolama kapalı: tercih bu oturumla sınırlı kalır */
  }
  window.dispatchEvent(new Event(DEGISTI));
}

export function tercihAbone(cb: () => void) {
  window.addEventListener(DEGISTI, cb);
  return () => window.removeEventListener(DEGISTI, cb);
}
