import { allow } from "@/lib/server/redis";

/** Görsel üreten uçlar için ortak koruma: beklenen sorgu birkaç kısa parametreden ibaret. */
export const MAX_QUERY_LENGTH = 256;

/** Sorgu çok uzunsa 414 döner, değilse null. */
export function rejectLongQuery(request: Request): Response | null {
  const { search } = new URL(request.url);
  if (search.length > MAX_QUERY_LENGTH) {
    return new Response("Sorgu çok uzun", { status: 414, headers: { "Cache-Control": "no-store" } });
  }
  return null;
}

/** Bilinmeyen slug/id: kısa süre CDN'de tutulur, aynı hatalı adres tekrar tekrar fonksiyonu çalıştırmasın. */
export function notFound(): Response {
  return new Response("Bulunamadı", {
    status: 404,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, s-maxage=300" },
  });
}

/** Geçersiz parametre (ör. bozuk tarih): 404 gibi kısa süre CDN'de tutulur, Redis'e gidilmez. */
export function badRequest(mesaj: string): Response {
  return new Response(mesaj, {
    status: 400,
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "public, s-maxage=300" },
  });
}

/** Görsel uçlarının başarılı yanıtı: çıktı adresin saf fonksiyonu olduğu için uzun süre önbellekte kalır. */
export const IMMUTABLE_IMAGE_CACHE = "public, max-age=86400, s-maxage=31536000, immutable";

/**
 * Görsel üretimi pahalı: sorgu uzunluğu + IP başına dakikada 30 üretim. Önbellekten (CDN) dönen
 * istekler fonksiyona ulaşmadığından sınır sadece yeni üretimleri sayar; sıradan kullanıcı takılmaz.
 * Redis yoksa ya da hata verirse sınır serbest bırakır (`allow`), görsel yine üretilir.
 */
export async function guardRender(request: Request): Promise<Response | null> {
  const tooLong = rejectLongQuery(request);
  if (tooLong) return tooLong;
  if (!(await allow(request, "gorsel", 30))) {
    return new Response("Çok fazla istek", {
      status: 429,
      headers: { "Cache-Control": "no-store", "Retry-After": "60" },
    });
  }
  return null;
}
