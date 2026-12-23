import { cleanName } from "./compare";

/**
 * Topluluk öneri formu: tarayıcı ve sunucu aynı doğrulamayı kullanır (form hatayı anında gösterir, sunucu yine de
 * kendisi denetler). Öneriler moderasyon kuyruğuna düşer, asla otomatik yayınlanmaz.
 */

export const ONERI_TURLERI = [
  { id: "test", ad: "Test fikri", ipucu: "Görmek istediğin bir kişilik ya da ilişki testi" },
  { id: "bmo", ad: "Bunu mu O mu sorusu", ipucu: "İki seçenekli, herkesin bir tarafı seçeceği bir soru" },
  { id: "eleme", ad: "Eleme oyunu fikri", ipucu: "Seçeneklerin ikişer ikişer yarıştığı bir turnuva" },
  { id: "genel", ad: "Genel öneri", ipucu: "Site hakkında aklına gelen her şey" },
  { id: "duzeltme", ad: "Düzeltme", ipucu: "Yanlış bilgi, yazım hatası ya da kırık bağlantı" },
] as const;

export type OneriTuru = (typeof ONERI_TURLERI)[number]["id"];

/** Karakter sınırları: [en az, en çok] */
export const SINIR = {
  baslik: [3, 80],
  metin: [10, 500],
  secenek: [2, 60],
} as const;

/** Düzeltme bildirimindeki sayfa yolunun en fazla uzunluğu */
export const SAYFA_MAKS = 200;

export type OneriAlani = "tur" | "baslik" | "metin" | "a" | "b" | "sayfa" | "rumuz";
export type OneriGirdi = Partial<Record<OneriAlani, unknown>>;
type Oneri = {
  tur: OneriTuru;
  baslik?: string;
  metin?: string;
  a?: string;
  b?: string;
  sayfa?: string;
  rumuz?: string;
};
type Hatalar = Partial<Record<OneriAlani, string>>;
type Sonuc = { ok: true; oneri: Oneri } | { ok: false; hatalar: Hatalar };

const turler = new Set<string>(ONERI_TURLERI.map((t) => t.id));

export function oneriTuruMu(x: unknown): x is OneriTuru {
  return typeof x === "string" && turler.has(x);
}

/**
 * Düzeltme bildiriminin hangi sayfa için yapıldığı. Yalnızca sitenin kendi yolu kabul edilir ("/rehber/ghosting-nedir"):
 * `/` ile başlamalı, en fazla 200 karakter olmalı; alan adı, protokol, "//" ile başlayan adres, ters eğik çizgi,
 * boşluk ve sorgu/çapa kabul edilmez. Geçersizse `undefined` döner.
 */
export function sayfaYolu(raw: unknown): string | undefined {
  if (typeof raw !== "string") return undefined;
  const s = raw.trim();
  if (s.length === 0 || s.length > SAYFA_MAKS) return undefined;
  if (!/^\/(?!\/)[A-Za-z0-9\-._~/%]*$/.test(s)) return undefined;
  return s;
}

/**
 * Serbest metni güvenli hâle getirir: kontrol, görünmez ve yön değiştiren karakterler (satır sonu hariç) ile `<>`
 * atılır, boşluklar sadeleşir. Kesme işareti ve tırnak korunur ("Ayşe'nin"); metin zaten React ile kaçırılarak basılır.
 */
export function temizMetin(raw: unknown): string {
  if (typeof raw !== "string") return "";
  return raw
    .normalize("NFC")
    .replace(/\r\n?/g, "\n")
    .replace(/[\p{Cc}\p{Cf}\p{Co}\p{Cn}]/gu, (c) => (c === "\n" ? c : ""))
    .replace(/[<>]/g, "")
    .replace(/[^\S\n]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Bağlantı/adres içeren metin reddedilir (reklam ve kötü niyetli link kuyruğa girmesin). Tam genişlikli harflerle
 * gizleme (ｗｗｗ．) NFKC ile yakalanır. Yaygın uzantılarla sınırlı: "vb." gibi kısaltmalar takılmaz.
 */
const BAGLANTI =
  /(?:[a-z][a-z0-9+.-]*:\/\/|\bwww\.|\bt\.me\/|[\p{L}\p{N}-]\.(?:com|net|org|info|biz|io|me|co|tr|ly|gl|gg|tv|xyz|app|dev|link|site|online|shop|store|club|top|ru|cn|de|uk|us)(?![\p{L}\p{N}]))/iu;

export function baglantiVar(metin: string): boolean {
  return BAGLANTI.test(metin.normalize("NFKC"));
}

function alan(hatalar: Hatalar, ad: OneriAlani, raw: unknown, [min, max]: readonly [number, number], zorunlu: boolean) {
  const s = temizMetin(raw);
  if (!s) {
    if (zorunlu) hatalar[ad] = "Bu alanı doldurman gerekiyor.";
    return undefined;
  }
  if (s.length < min) hatalar[ad] = `En az ${min} karakter yazmalısın.`;
  else if (s.length > max) hatalar[ad] = `En fazla ${max} karakter yazabilirsin.`;
  else if (baglantiVar(s)) hatalar[ad] = "Bağlantı ya da site adresi ekleyemezsin.";
  return s;
}

export function oneriDogrula(g: OneriGirdi): Sonuc {
  const hatalar: Hatalar = {};
  const tur = g.tur;
  if (!oneriTuruMu(tur)) return { ok: false, hatalar: { tur: "Bir öneri türü seç." } };
  const oneri: Oneri = { tur };

  if (tur === "bmo") {
    oneri.a = alan(hatalar, "a", g.a, SINIR.secenek, true);
    oneri.b = alan(hatalar, "b", g.b, SINIR.secenek, true);
    if (oneri.a && oneri.b && oneri.a.toLocaleLowerCase("tr") === oneri.b.toLocaleLowerCase("tr") && !hatalar.b)
      hatalar.b = "İki seçenek birbirinden farklı olmalı.";
  } else if (tur === "genel") {
    oneri.metin = alan(hatalar, "metin", g.metin, SINIR.metin, true);
  } else if (tur === "duzeltme") {
    oneri.metin = alan(hatalar, "metin", g.metin, SINIR.metin, true);
    // Sayfa isteğe bağlı; yazıldıysa sitenin kendi yolu olmalı
    const bos = g.sayfa === undefined || (typeof g.sayfa === "string" && g.sayfa.trim() === "");
    if (!bos) {
      oneri.sayfa = sayfaYolu(g.sayfa);
      if (!oneri.sayfa) hatalar.sayfa = "Sitedeki sayfanın yolunu yaz (ör. /rehber/ghosting-nedir).";
    }
  } else {
    oneri.baslik = alan(hatalar, "baslik", g.baslik, SINIR.baslik, true);
    oneri.metin = alan(hatalar, "metin", g.metin, SINIR.metin, false);
  }

  // Rumuz projedeki isim temizleyicisinden geçer (24 karakter, HTML ve görünmez karakterler atılır)
  const rumuz = cleanName(g.rumuz);
  if (rumuz) {
    if (baglantiVar(rumuz)) hatalar.rumuz = "Rumuzda bağlantı olamaz.";
    else oneri.rumuz = rumuz;
  }

  if (Object.keys(hatalar).length > 0) return { ok: false, hatalar };
  // Tanımsız alanlar kayda girmesin
  for (const k of Object.keys(oneri) as (keyof Oneri)[]) if (oneri[k] === undefined) delete oneri[k];
  return { ok: true, oneri };
}
