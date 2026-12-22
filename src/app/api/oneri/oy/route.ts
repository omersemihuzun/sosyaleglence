import { siradakiAdaylar } from "@/content/siradaki-testler";
import { allow, badRequest, json, readJson, redisIle, tooMany } from "@/lib/server/redis";

const ids = new Set(siradakiAdaylar.map((a) => a.id));
const ANAHTAR = "oy:siradaki";
const kapali = () => json({ enabled: false });
const kullanilamaz = () => json({ error: "Oylar şu an kaydedilemiyor" }, { status: 503 });

/** Hash'ten yalnızca listedeki adayların sayıları döner (eski adaylar ve negatif değerler elenir). */
function sayilar(raw: Record<string, unknown> | null): Record<string, number> {
  return Object.fromEntries(siradakiAdaylar.map((a) => [a.id, Math.max(0, Number(raw?.[a.id] ?? 0) || 0)]));
}

/** GET -> { enabled, oylar: { [adayId]: sayı } }. Sorgu parametresi kabul edilmez (CDN önbelleği atlatılmasın). */
export async function GET(request: Request) {
  if (new URL(request.url).searchParams.size > 0) return badRequest();
  return redisIle("api/oneri/oy", kapali, async (redis) => {
    const raw = await redis.hgetall<Record<string, unknown>>(ANAHTAR);
    return json({ enabled: true, oylar: sayilar(raw) }, { cache: 30 });
  });
}

/**
 * POST { id } -> adaya bir oy. Tarayıcı aday başına bir kez oy verir (localStorage); sunucu tarafında IP özeti
 * başına dakikada 10 oy sınırı var.
 */
export async function POST(request: Request) {
  const body = await readJson<{ id?: unknown }>(request, 256);
  const id = body?.id;
  if (typeof id !== "string" || !ids.has(id)) return badRequest();
  return redisIle("api/oneri/oy", kullanilamaz, async (redis) => {
    if (!(await allow(request, "siradaki-oy", 10))) return tooMany();
    const [, raw] = await redis.pipeline().hincrby(ANAHTAR, id, 1).hgetall<Record<string, unknown>>(ANAHTAR).exec();
    return json({ enabled: true, oylar: sayilar(raw as Record<string, unknown> | null) });
  });
}
