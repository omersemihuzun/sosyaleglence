/**
 * Mağaza bağlantıları.
 *
 * Şu an her fikir için mağazaların arama sonucuna gidiyoruz: ürün ve fiyat
 * uydurmuyoruz, link de hiçbir zaman kırılmıyor. Affiliate takibi ortam değişkenleriyle açılır
 * (ayrıntılar: docs/gelir-ve-sosyal.md):
 *
 * - Amazon: NEXT_PUBLIC_AMAZON_TAG tanımlanırsa ?tag= otomatik eklenir.
 * - Trendyol / Hepsiburada: link biçimini varsaymıyoruz. Partner panelinin verdiği sorgu
 *   parametreleri NEXT_PUBLIC_TRENDYOL_AFF_PARAMS / NEXT_PUBLIC_HEPSIBURADA_AFF_PARAMS
 *   değişkenine "utm_source=x&aff_id=y" biçiminde yazılır ve arama linkine eklenir.
 *   Program bir yönlendirme (deeplink) adresi istiyorsa ilgili wrap fonksiyonu güncellenir.
 */

type Store = {
  id: "trendyol" | "hepsiburada" | "amazon";
  name: string;
  color: string;
  url: (query: string) => string;
};

const amazonTag = process.env.NEXT_PUBLIC_AMAZON_TAG;
const trendyolParams = process.env.NEXT_PUBLIC_TRENDYOL_AFF_PARAMS;
const hepsiburadaParams = process.env.NEXT_PUBLIC_HEPSIBURADA_AFF_PARAMS;

/**
 * "a=1&b=2" biçimindeki affiliate parametrelerini adresin sonuna ekler. Baştaki "?" ya da "&" tolere edilir.
 * Arama terimi (`protectedKey`) ezilemez; boş anahtarlar atılır. Değişken yoksa adres hiç değişmez.
 */
export function withAffParams(url: string, raw: string | undefined, protectedKey = "q"): string {
  const extra = new URLSearchParams();
  for (const [k, v] of new URLSearchParams((raw ?? "").trim().replace(/^[?&]+/, ""))) {
    if (k && k !== protectedKey) extra.append(k, v);
  }
  const s = extra.toString();
  return s ? `${url}${url.includes("?") ? "&" : "?"}${s}` : url;
}

function wrapTrendyol(url: string) {
  return withAffParams(url, trendyolParams);
}

function wrapHepsiburada(url: string) {
  return withAffParams(url, hepsiburadaParams);
}

export const stores: Store[] = [
  {
    id: "trendyol",
    name: "Trendyol",
    color: "#F27A1A",
    url: (q) => wrapTrendyol(`https://www.trendyol.com/sr?q=${encodeURIComponent(q)}`),
  },
  {
    id: "hepsiburada",
    name: "Hepsiburada",
    color: "#FF6000",
    url: (q) => wrapHepsiburada(`https://www.hepsiburada.com/ara?q=${encodeURIComponent(q)}`),
  },
  {
    id: "amazon",
    name: "Amazon",
    color: "#232F3E",
    url: (q) =>
      `https://www.amazon.com.tr/s?k=${encodeURIComponent(q)}${amazonTag ? `&tag=${encodeURIComponent(amazonTag)}` : ""}`,
  },
];
