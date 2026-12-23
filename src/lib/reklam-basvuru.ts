import { reklamPaketleri, type ReklamPaketId } from "@/content/reklam-paketleri";
import { baglantiVar, temizMetin } from "./oneri";

/**
 * /reklam başvuru formu: tarayıcı ve sunucu aynı doğrulamayı kullanır. Başvurular yalnızca yanıt vermek için
 * saklanır (kuyruk, 180 gün), sitede hiçbir yerde yayınlanmaz.
 */

/** Karakter sınırları: [en az, en çok] */
export const BASVURU_SINIR = {
  marka: [2, 80],
  mesaj: [10, 1000],
} as const;
export const EPOSTA_MAKS = 254;
export const SITE_MAKS = 200;

export type BasvuruAlani = "marka" | "eposta" | "paket" | "site" | "mesaj" | "onay";
export type BasvuruGirdi = Partial<Record<BasvuruAlani, unknown>>;
type Basvuru = { marka: string; eposta: string; paket: ReklamPaketId; site?: string; mesaj: string };
type Hatalar = Partial<Record<BasvuruAlani, string>>;
type Sonuc = { ok: true; basvuru: Basvuru } | { ok: false; hatalar: Hatalar };

const paketler = new Set<string>(reklamPaketleri.map((p) => p.id));

function paketMi(x: unknown): x is ReklamPaketId {
  return typeof x === "string" && paketler.has(x);
}

/**
 * E-posta adresini doğrular; geçersizse undefined. Yerel kısım ve alan adı boşluk, `<>()[],;:"` ve kontrol
 * karakteri içeremez; alan adında en az bir nokta ve 2+ harfli bir uzantı olmalı. Alan adı küçük harfe çevrilir.
 */
export function epostaDogrula(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const s = raw.normalize("NFC").trim();
  if (s.length === 0 || s.length > EPOSTA_MAKS) return undefined;
  const m =
    /^([^\s@<>()[\]\\,;:"\p{Cc}\p{Cf}]{1,64})@((?:[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?\.)+[\p{L}]{2,})$/u.exec(
      s,
    );
  if (!m) return undefined;
  return `${m[1]}@${m[2].toLocaleLowerCase("tr")}`;
}

/**
 * Marka web sitesi: yalnızca https, kullanıcı adı/parola yok, alan adında nokta, en fazla 200 karakter.
 * Geçersizse undefined.
 */
export function siteDogrula(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const s = raw.trim();
  if (s.length === 0 || s.length > SITE_MAKS || /\s/.test(s)) return undefined;
  try {
    const u = new URL(s);
    if (u.protocol !== "https:" || u.username || u.password || !u.hostname.includes(".")) return undefined;
    if (u.hostname.endsWith(".")) return undefined;
    return u.toString();
  } catch {
    return undefined;
  }
}

function metin(hatalar: Hatalar, ad: "marka" | "mesaj", raw: unknown, [min, max]: readonly [number, number]) {
  const s = temizMetin(raw);
  if (!s) hatalar[ad] = "Bu alanı doldurman gerekiyor.";
  else if (s.length < min) hatalar[ad] = `En az ${min} karakter yazmalısın.`;
  else if (s.length > max) hatalar[ad] = `En fazla ${max} karakter yazabilirsin.`;
  else if (baglantiVar(s)) hatalar[ad] = "Bağlantıyı buraya değil, web sitesi alanına yaz.";
  return s;
}

export function basvuruDogrula(g: BasvuruGirdi): Sonuc {
  const hatalar: Hatalar = {};
  const marka = metin(hatalar, "marka", g.marka, BASVURU_SINIR.marka);

  const eposta = epostaDogrula(g.eposta);
  if (!eposta)
    hatalar.eposta =
      typeof g.eposta === "string" && g.eposta.trim()
        ? "Geçerli bir e-posta adresi yaz (ör. ad@marka.com)."
        : "Sana dönebilmemiz için e-posta adresi gerekli.";

  const paket = g.paket;
  if (!paketMi(paket)) hatalar.paket = "Bir paket seç.";

  let site: string | undefined;
  const siteBos = g.site === undefined || (typeof g.site === "string" && g.site.trim() === "");
  if (!siteBos) {
    site = siteDogrula(g.site);
    if (!site) hatalar.site = "https:// ile başlayan geçerli bir adres yaz.";
  }

  const mesaj = metin(hatalar, "mesaj", g.mesaj, BASVURU_SINIR.mesaj);

  if (g.onay !== true) hatalar.onay = "Başvurunu yanıtlayabilmemiz için onay kutusunu işaretlemelisin.";

  if (Object.keys(hatalar).length > 0 || !eposta || !paketMi(paket)) return { ok: false, hatalar };
  return { ok: true, basvuru: { marka, eposta, paket, mesaj, ...(site ? { site } : {}) } };
}
