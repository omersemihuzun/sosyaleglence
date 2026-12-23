import { basvuruDogrula, type BasvuruGirdi } from "@/lib/reklam-basvuru";
import { allow, badRequest, json, readJson, redisIle } from "@/lib/server/redis";

/** Bir başvuru en fazla 180 gün saklanır (yanıt ve olası anlaşma süreci için; sonra kendiliğinden silinir). */
const BASVURU_TTL = 60 * 60 * 24 * 180;
/** Kuyruk (başvuru kimlikleri) en fazla bu kadar kayıt tutar; eskiler düşer. */
const KUYRUK_MAKS = 200;
/** IP başına saatte en fazla bu kadar başvuru. */
const SAATLIK_SINIR = 3;

const kullanilamaz = () => json({ error: "Başvurular şu an alınamıyor" }, { status: 503 });

function yeniId(): string {
  const b = crypto.getRandomValues(new Uint8Array(6));
  return Array.from(b, (x) => x.toString(16).padStart(2, "0")).join("");
}

/**
 * POST { marka, eposta, paket, site?, mesaj, onay: true, ek? } -> { ok: true }.
 * Başvuru `reklam:<id>` anahtarına (180 gün) yazılır, kimliği `reklam:kuyruk` listesine eklenir; `npm run reklam`
 * ile elle okunur. E-posta yalnızca yanıt için saklanır: hiçbir kayda (log) yazılmaz, IP ya da IP özeti başvuruyla
 * birlikte tutulmaz. Hata kaydı (redisIle -> hataKaydet) istek gövdesini içermez.
 */
export async function POST(request: Request) {
  const body = await readJson<BasvuruGirdi & { ek?: unknown }>(request, 8192);
  if (!body || typeof body !== "object" || Array.isArray(body)) return badRequest();
  // Bal küpü: görünmez "ek" alanını yalnızca botlar doldurur. Başarılı gibi yanıt verilir, hiçbir şey yazılmaz.
  if (typeof body.ek === "string" && body.ek !== "") return json({ ok: true });

  const sonuc = basvuruDogrula(body);
  if (!sonuc.ok) return json({ error: "Geçersiz başvuru", hatalar: sonuc.hatalar }, { status: 400 });

  return redisIle("api/reklam", kullanilamaz, async (redis) => {
    if (!(await allow(request, "reklam", SAATLIK_SINIR, "1 h"))) {
      return json({ error: "Çok fazla başvuru" }, { status: 429, headers: { "Retry-After": "3600" } });
    }
    const id = yeniId();
    await redis
      .multi()
      .set(`reklam:${id}`, { id, ...sonuc.basvuru, onay: true, t: Date.now() }, { ex: BASVURU_TTL })
      .lpush("reklam:kuyruk", id)
      .ltrim("reklam:kuyruk", 0, KUYRUK_MAKS - 1)
      .expire("reklam:kuyruk", BASVURU_TTL)
      .exec();
    return json({ ok: true });
  });
}
