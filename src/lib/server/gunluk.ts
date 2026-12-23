/**
 * Yapılandırılmış hata kaydı (Vercel runtime logs'ta tek satır JSON olarak okunur).
 * Kişisel veri yazılmaz: istek gövdesi, isim, e-posta, IP, kod ya da anahtar asla kayda girmez. Upstash hata mesajları
 * gönderilen komutu (anahtar + değerler: karşılaştırma isimleri, hız sınırı anahtarları) içerdiği için kesilir.
 */

type Alan = string | number | boolean | undefined;

const MAKS_MESAJ = 160;
const IPV4 = /\b\d{1,3}(?:\.\d{1,3}){3}\b/g;
const IPV6 = /\b(?:[0-9a-f]{0,4}:){2,7}[0-9a-f]{0,4}\b/gi;
const UZUN_HEX = /\b[a-f0-9]{10,}\b/gi;
/** Bülten uçları e-posta işler: kütüphane hata mesajına bir adres karışırsa kayda girmesin */
const EPOSTA = /[^\s"'<>()[\],;:]+@[^\s"'<>()[\],;:]+/g;

/** Hatanın adı ve kişisel veriden arındırılmış kısa mesajı */
export function hataOzeti(err: unknown): { hata: string; mesaj: string } {
  const hata = err instanceof Error ? err.name : typeof err;
  const ham = err instanceof Error ? err.message : typeof err === "string" ? err : "";
  const mesaj = ham
    .split(", command was:")[0]
    .replace(EPOSTA, "[eposta]")
    .replace(IPV4, "[ip]")
    .replace(IPV6, "[ip]")
    .replace(UZUN_HEX, "[kod]")
    .slice(0, MAKS_MESAJ);
  return { hata, mesaj };
}

/** `olay`: hatanın oluştuğu yer (ör. "api/anket"). `alanlar`: kişisel olmayan ek bağlam. */
export function hataKaydet(olay: string, err: unknown, alanlar: Record<string, Alan> = {}) {
  console.error(JSON.stringify({ seviye: "hata", olay, ...alanlar, ...hataOzeti(err) }));
}
