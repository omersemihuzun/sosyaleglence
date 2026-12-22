import { connection } from "next/server";
import { saglikDurumu } from "@/app/api/_lib/saglik";
import { getRedis, json } from "@/lib/server/redis";

/**
 * GET /api/saglik -> { durum, surum, ortam, redis: { durum, ms? } }
 * 200: site sağlıklı (Redis çalışıyor ya da hiç yapılandırılmamış). 503: Redis yapılandırılmış ama erişilemiyor.
 * Her zaman `no-store`. Sır, ortam değişkeni değeri ya da bağlantı adresi dönmez.
 */
export async function GET() {
  await connection(); // derleme sırasında önceden üretilmesin; her istekte çalışsın
  const saglik = await saglikDurumu(getRedis());
  return json(saglik, { status: saglik.durum === "iyi" ? 200 : 503 });
}
