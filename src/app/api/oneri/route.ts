import { oneriDogrula, type OneriGirdi } from "@/lib/oneri";
import { allow, badRequest, json, readJson, redisIle } from "@/lib/server/redis";

/** Bir öneri en fazla 90 gün saklanır (moderasyon için yeterli; sonra kendiliğinden silinir). */
const ONERI_TTL = 60 * 60 * 24 * 90;
/** Kuyruk (öneri kimlikleri) en fazla bu kadar kayıt tutar; eskiler düşer. */
const KUYRUK_MAKS = 500;
/** IP başına saatte en fazla bu kadar öneri. */
const SAATLIK_SINIR = 5;

const kullanilamaz = () => json({ error: "Öneriler şu an alınamıyor" }, { status: 503 });

function yeniId(): string {
  const b = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
}

/**
 * POST { tur, baslik?, metin?, a?, b?, sayfa?, rumuz?, ek? } -> { ok: true }.
 * Öneri `oneri:<id>` anahtarına (90 gün) yazılır, kimliği `oneri:kuyruk` listesine eklenir. Yayına otomatik
 * girmez: `npm run oneriler` ile elle okunur. IP ya da IP özeti öneriyle birlikte saklanmaz.
 * `tur: "duzeltme"` hata bildirimidir: `sayfa` yalnızca sitenin kendi yolu olabilir (ör. "/rehber/ghosting-nedir");
 * alan adı ya da tam adres 400 ile reddedilir.
 */
export async function POST(request: Request) {
  const body = await readJson<OneriGirdi & { ek?: unknown }>(request, 4096);
  if (!body || typeof body !== "object" || Array.isArray(body)) return badRequest();
  // Bal küpü: görünmez "ek" alanını yalnızca botlar doldurur. Başarılı gibi yanıt verilir, hiçbir şey yazılmaz.
  if (typeof body.ek === "string" && body.ek !== "") return json({ ok: true });

  const sonuc = oneriDogrula(body);
  if (!sonuc.ok) return json({ error: "Geçersiz öneri", hatalar: sonuc.hatalar }, { status: 400 });

  return redisIle("api/oneri", kullanilamaz, async (redis) => {
    if (!(await allow(request, "oneri", SAATLIK_SINIR, "1 h"))) {
      return json({ error: "Çok fazla öneri" }, { status: 429, headers: { "Retry-After": "3600" } });
    }
    const id = yeniId();
    await redis
      .multi()
      .set(`oneri:${id}`, { id, ...sonuc.oneri, t: Date.now() }, { ex: ONERI_TTL })
      .lpush("oneri:kuyruk", id)
      .ltrim("oneri:kuyruk", 0, KUYRUK_MAKS - 1)
      .expire("oneri:kuyruk", ONERI_TTL)
      .exec();
    return json({ ok: true });
  });
}
