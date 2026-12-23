import { tokenDogrula } from "@/lib/bulten-token";
import { anahtar, bultenKapali, bultenSunucuAyari } from "@/lib/server/bulten";
import { allowWrite, json, redisIle, tekParametre, tooMany } from "@/lib/server/redis";

/**
 * Abonelikten çıkış. Belirteç adreste: `?t=<imzalı belirteç>`.
 *
 * POST: RFC 8058 tek tık. E-postadaki `List-Unsubscribe: <https://.../api/bulten/cik?t=...>` ve
 * `List-Unsubscribe-Post: List-Unsubscribe=One-Click` başlıkları sayesinde posta sağlayıcısı bu adrese gövdesi
 * "List-Unsubscribe=One-Click" olan bir POST atar; çerez, oturum ya da yönlendirme gerekmez. Sitedeki /bulten/cik
 * sayfasının düğmesi de aynı ucu çağırır. Abonelik kaydı (e-posta dahil) kalıcı olarak silinir. İşlem tekrarlanabilir:
 * zaten silinmiş kayıtta da 200 döner. Gövde okunmaz (form ya da boş gövde gelebilir).
 *
 * GET: hiçbir şey silmez (bağlantı önizleyicileri ve tarayıcılar GET atar); kullanıcıyı onay düğmeli sayfaya yollar.
 */
export async function POST(request: Request) {
  const ayar = bultenSunucuAyari();
  if (!ayar) return bultenKapali();
  const yuk = await tokenDogrula(ayar.gizli, tekParametre(request, "t"), "cik");
  if (!yuk) return json({ error: "Bağlantı geçersiz" }, { status: 400 });

  return redisIle("api/bulten/cik", bultenKapali, async (redis) => {
    if (!(await allowWrite(request))) return tooMany();
    await redis.multi().del(anahtar.abone(yuk.i)).srem(anahtar.aboneler, yuk.i).del(anahtar.bekle(yuk.i)).exec();
    return json({ ok: true });
  });
}

export function GET(request: Request) {
  const t = tekParametre(request, "t") ?? "";
  const hedef = new URL(`/bulten/cik${t ? `?t=${encodeURIComponent(t)}` : ""}`, request.url);
  return new Response(null, {
    status: 303,
    headers: { Location: hedef.toString(), "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}
