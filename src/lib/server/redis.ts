import "server-only";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { hataKaydet } from "./gunluk";

/** Tek bir Redis isteği (yeniden denemeler dahil) en fazla bu kadar sürer; sonra hata olarak ele alınır. */
const REDIS_ZAMAN_ASIMI_MS = 2500;
/** Hız sınırı bu sürede yanıt alamazsa isteğe izin verir (Redis yavaşken site takılmasın). */
const HIZ_SINIRI_ZAMAN_ASIMI_MS = 1000;

/**
 * Upstash Redis bağlantısı (Vercel Marketplace üzerinden kurulur, ortam değişkenleri otomatik gelir).
 * Değişkenler yoksa (ör. yerel geliştirme, ilk deploy) null döner: istatistikler gizlenir, site çalışmaya devam eder.
 * Varsayılan istemci ağ hatasında 5 kez (~4 sn) yeniden dener ve zaman aşımı yoktur; burada süre sınırlı.
 */
let client: Redis | null | undefined;

export function getRedis(): Redis | null {
  if (client !== undefined) return client;
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  client =
    url && token
      ? new Redis({
          url,
          token,
          retry: { retries: 2, backoff: (n) => 50 * 2 ** n },
          signal: () => AbortSignal.timeout(REDIS_ZAMAN_ASIMI_MS),
        })
      : null;
  return client;
}

/**
 * Redis gerektiren işi çalıştırır. Bağlantı yapılandırılmamışsa, ya da iş hata / zaman aşımıyla biterse
 * `yedek` yanıtı döner (hata kişisel veri içermeden kaydedilir). Böylece Redis sorunu 500'e dönüşmez.
 */
export async function redisIle(
  uc: string,
  yedek: () => Response,
  is: (redis: Redis) => Promise<Response>,
): Promise<Response> {
  const redis = getRedis();
  if (!redis) return yedek();
  try {
    return await is(redis);
  } catch (err) {
    hataKaydet(uc, err);
    return yedek();
  }
}

/** İstemci IP'si. Vercel x-real-ip / x-forwarded-for başlığını kendisi yazar; istemcinin gönderdiği değeri ezer. */
function clientIp(request: Request) {
  return request.headers.get("x-real-ip") || request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anon";
}

/** Hız sınırı anahtarı: IP'nin SHA-256 özetinin ilk 16 hanesi. Ham IP Redis'e (ve hata kayıtlarına) hiç gitmez. */
export async function ipAnahtari(request: Request): Promise<string> {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(clientIp(request)));
  return Array.from(new Uint8Array(b).slice(0, 8), (x) => x.toString(16).padStart(2, "0")).join("");
}

const limiters = new Map<string, Ratelimit | null>();

type Pencere = Parameters<typeof Ratelimit.slidingWindow>[1];

/**
 * Ad verilmiş, IP başına dakikalık sınır: ör. yazma ("yaz", 40), karşılaştırma kodlarını deneyerek tarama
 * ("oku", 30) ya da önbellekte olmayan pahalı görsel üretimi ("gorsel", 30). Veritabanı yoksa, yavaşsa ya da
 * hata verirse serbest bırakır (fail-open): sınır kötüye kullanıma karşı, sıradan ziyaretçiyi engellememeli.
 * `pencere` varsayılan bir dakika; seyrek ama değerli yazmalar (ör. öneri formu) için "1 h" gibi daha uzun verilebilir.
 */
export async function allow(request: Request, ad: string, adet = 30, pencere: Pencere = "60 s"): Promise<boolean> {
  if (!limiters.has(ad)) {
    const redis = getRedis();
    limiters.set(
      ad,
      redis
        ? new Ratelimit({
            redis,
            limiter: Ratelimit.slidingWindow(adet, pencere),
            prefix: `rl:${ad}`,
            analytics: false,
            timeout: HIZ_SINIRI_ZAMAN_ASIMI_MS,
          })
        : null,
    );
  }
  const l = limiters.get(ad);
  if (!l) return true;
  try {
    const { success } = await l.limit(await ipAnahtari(request));
    return success;
  } catch (err) {
    hataKaydet("hiz-siniri", err, { ad });
    return true;
  }
}

/** Yazma isteklerine IP başına sınır: dakikada 40 istek. */
export function allowWrite(request: Request): Promise<boolean> {
  return allow(request, "yaz", 40);
}

/**
 * Gövdeyi en fazla `max` bayt okuyup JSON'a çevirir; aşarsa, bozuksa ya da başka bir siteden gönderildiyse null.
 * Boyut önce `Content-Length` başlığından, sonra okunan bayt sayısından (akış halinde, sınır aşılınca kesilerek)
 * denetlenir; başlıksız (chunked) büyük gövde belleğe alınmaz.
 * `Sec-Fetch-Site: cross-site`: başka bir sitenin ziyaretçinin tarayıcısı üzerinden yazmasını (sayaç şişirme) engeller.
 */
export async function readJson<T>(request: Request, max = 4096): Promise<T | null> {
  if (request.headers.get("sec-fetch-site") === "cross-site") return null;
  const declared = Number(request.headers.get("content-length") ?? 0);
  if (declared > max) return null;
  if (!request.body) return null;
  const reader = request.body.getReader();
  const parcalar: Uint8Array[] = [];
  let boyut = 0;
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      boyut += value.byteLength;
      if (boyut > max) {
        await reader.cancel().catch(() => {});
        return null;
      }
      parcalar.push(value);
    }
  } catch {
    return null;
  }
  const bayt = new Uint8Array(boyut);
  let i = 0;
  for (const p of parcalar) {
    bayt.set(p, i);
    i += p.byteLength;
  }
  try {
    return JSON.parse(new TextDecoder().decode(bayt)) as T;
  } catch {
    return null;
  }
}

/**
 * Sorgudaki tek beklenen parametrenin değeri. Başka parametre varsa null: istatistik GET'leri CDN'de önbellekli,
 * rastgele ek parametreyle (`?id=x&_=123`) önbelleği atlayıp her isteği Redis'e düşürmek mümkün olmasın.
 */
export function tekParametre(request: Request, ad: string): string | null {
  const params = new URL(request.url).searchParams;
  for (const k of params.keys()) if (k !== ad) return null;
  const degerler = params.getAll(ad);
  return degerler.length <= 1 ? (degerler[0] ?? "") : null;
}

export function json(data: unknown, init?: ResponseInit & { cache?: number }) {
  const headers = new Headers(init?.headers);
  headers.set("Content-Type", "application/json; charset=utf-8");
  headers.set(
    "Cache-Control",
    init?.cache ? `public, s-maxage=${init.cache}, stale-while-revalidate=${init.cache * 5}` : "no-store",
  );
  return new Response(JSON.stringify(data), { ...init, headers });
}

/** Ortak yanıtlar */
export const tooMany = () => json({ error: "Çok fazla istek" }, { status: 429, headers: { "Retry-After": "60" } });
export const badRequest = () => json({ error: "Geçersiz istek" }, { status: 400 });

export const ID = /^[a-z0-9-]{1,64}$/;
