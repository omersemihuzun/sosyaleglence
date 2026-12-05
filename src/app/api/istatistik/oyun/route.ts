import { oyunAnahtari, oyunOlayiniDogrula } from "@/app/api/_lib/oyun-olay";
import { allowWrite, getRedis, json, readJson } from "@/lib/server/redis";

/**
 * Oyun hunisi (anonim, toplam sayaçlar): çift oyunları ve eleme turnuvalarını kaç kişi başlatıp bitirdi.
 *   POST { tur: "cift" | "eleme", slug, olay: "basla" | "bitir" }  ->  o:<tur>:<slug> basla / bitir
 * Aynı tarayıcıdan aynı olay 10 dakikada bir gönderilir (src/lib/client/stats.ts). Raporlama: npm run rapor
 */
export async function POST(request: Request) {
  const olay = oyunOlayiniDogrula(await readJson(request, 256));
  if (!olay) return json({ error: "Geçersiz istek" }, { status: 400 });

  const redis = getRedis();
  if (!redis) return json({ enabled: false });
  if (!(await allowWrite(request))) return json({ error: "Çok fazla istek" }, { status: 429 });

  await redis.hincrby(oyunAnahtari(olay), olay.olay, 1);
  return json({ ok: true });
}
