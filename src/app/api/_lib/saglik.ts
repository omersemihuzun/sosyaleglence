import type { Redis } from "@upstash/redis";
import { hataKaydet } from "@/lib/server/gunluk";

type RedisDurumu = "calisiyor" | "hata" | "yapilandirilmamis";

type Saglik = {
  durum: "iyi" | "bozuk";
  surum: string;
  ortam: string;
  redis: { durum: RedisDurumu; ms?: number };
};

/** Sürüm: Vercel'in yazdığı commit SHA'sının kısa hali. Biçimi tutmayan değer (ör. yanlış ayar) basılmaz. */
export function surumBilgisi(env: Record<string, string | undefined> = process.env): { surum: string; ortam: string } {
  const sha = env.VERCEL_GIT_COMMIT_SHA ?? "";
  const ortam = env.VERCEL_ENV ?? "";
  return {
    surum: /^[0-9a-f]{7,40}$/i.test(sha) ? sha.slice(0, 12).toLowerCase() : "bilinmiyor",
    ortam: ["production", "preview", "development"].includes(ortam) ? ortam : "yerel",
  };
}

/** Aynı örnekte kısa süre içindeki tekrar istekler Redis'e gitmez (izleme ya da kötüye kullanım maliyeti). */
const ONBELLEK_MS = 10_000;
let son: { at: number; redis: Saglik["redis"] } | undefined;

async function redisDurumu(redis: Redis | null, simdi: number): Promise<Saglik["redis"]> {
  if (!redis) return { durum: "yapilandirilmamis" };
  if (son && simdi - son.at < ONBELLEK_MS) return son.redis;
  const t = performance.now();
  let sonuc: Saglik["redis"];
  try {
    await redis.ping();
    sonuc = { durum: "calisiyor", ms: Math.round(performance.now() - t) };
  } catch (err) {
    hataKaydet("api/saglik", err);
    sonuc = { durum: "hata" };
  }
  son = { at: simdi, redis: sonuc };
  return sonuc;
}

/**
 * Sağlık özeti. Redis yapılandırılmamışsa site yine çalışır (istatistikler gizli): "iyi".
 * Yapılandırılmış ama erişilemiyorsa "bozuk" (karşılaştırma ve tanıyor oyunları çalışmaz).
 */
export async function saglikDurumu(
  redis: Redis | null,
  env: Record<string, string | undefined> = process.env,
  simdi = Date.now(),
): Promise<Saglik> {
  const r = await redisDurumu(redis, simdi);
  return { durum: r.durum === "hata" ? "bozuk" : "iyi", ...surumBilgisi(env), redis: r };
}

/** Testler için önbelleği sıfırlar */
export function saglikOnbellekSifirla() {
  son = undefined;
}
