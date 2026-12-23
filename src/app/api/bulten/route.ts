import { after } from "next/server";
import { epostaNormalize, ONAY_SURESI_SAAT, ONAY_SURUMU } from "@/lib/bulten";
import { bultenBaglantilari, onayEpostasi, resendIstegi } from "@/lib/bulten-eposta";
import { aboneKimligi, rastgeleHex, tokenImzala } from "@/lib/bulten-token";
import { anahtar, bultenKapali, bultenSunucuAyari, type BekleyenKayit } from "@/lib/server/bulten";
import { hataKaydet } from "@/lib/server/gunluk";
import { allow, badRequest, json, readJson, redisIle } from "@/lib/server/redis";
import { site } from "@/lib/site";

const BEKLEME_SN = ONAY_SURESI_SAAT * 60 * 60;
/** Aynı adrese en fazla bu aralıkla doğrulama e-postası gider (başkasının adresini e-postaya boğmayı önler). */
const YENIDEN_GONDERME_SN = 15 * 60;
/** IP başına saatte en fazla bu kadar kayıt isteği */
const SAATLIK_SINIR = 5;

/**
 * POST { eposta, onay: true, ek? } -> her durumda aynı { ok: true }.
 *
 * Çift onay: adres yalnızca "beklemede" yazılır (48 saat) ve imzalı, süreli, tek kullanımlık bir bağlantı gönderilir.
 * Bağlantı onaylanmadan bülten gitmez. Yanıt; adresin zaten abone olup olmadığını, yakın zamanda kayıt olup
 * olmadığını ya da e-postanın gidip gitmediğini söylemez (bilgi sızmaz). E-posta yanıttan sonra (`after`)
 * gönderilir: yanıt süresi de gönderim olup olmadığını ele vermez. Adres hiçbir kayda (log) yazılmaz.
 */
export async function POST(request: Request) {
  const ayar = bultenSunucuAyari();
  if (!ayar) return bultenKapali();

  const body = await readJson<{ eposta?: unknown; onay?: unknown; ek?: unknown }>(request, 1024);
  if (!body || typeof body !== "object" || Array.isArray(body)) return badRequest();
  // Bal küpü: görünmez "ek" alanını yalnızca botlar doldurur. Aynı başarılı yanıt, hiçbir şey yazılmaz.
  if (typeof body.ek === "string" && body.ek !== "") return json({ ok: true });

  const hatalar: { eposta?: string; onay?: string } = {};
  const eposta = epostaNormalize(body.eposta);
  if (!eposta) hatalar.eposta = "Geçerli bir e-posta adresi yaz.";
  if (body.onay !== true) hatalar.onay = "Bülteni alabilmen için onay kutusunu işaretlemelisin.";
  if (!eposta || hatalar.onay) return json({ error: "Geçersiz istek", hatalar }, { status: 400 });

  return redisIle("api/bulten", bultenKapali, async (redis) => {
    if (!(await allow(request, "bulten", SAATLIK_SINIR, "1 h"))) {
      return json({ error: "Çok fazla istek" }, { status: 429, headers: { "Retry-After": "3600" } });
    }
    const k = await aboneKimligi(ayar.gizli, eposta);
    // Zaten aboneyse yeni e-posta gitmez; 15 dakika içinde tekrar istenirse de gitmez. Yanıt yine aynı.
    const zatenAbone = (await redis.exists(anahtar.abone(k))) > 0;
    const sirada = !zatenAbone && (await redis.set(anahtar.son(k), "1", { nx: true, ex: YENIDEN_GONDERME_SN }));
    if (sirada) {
      const n = rastgeleHex();
      const kayit: BekleyenKayit = { e: eposta, s: ONAY_SURUMU, n };
      await redis.set(anahtar.bekle(k), kayit, { ex: BEKLEME_SN });
      const token = await tokenImzala(ayar.gizli, {
        a: "onay",
        i: k,
        n,
        x: Math.floor(Date.now() / 1000) + BEKLEME_SN,
      });
      const { onay } = bultenBaglantilari(site.url, token);
      const icerik = onayEpostasi({ onayUrl: onay, siteUrl: site.url });
      after(async () => {
        try {
          const res = await resendIstegi(
            ayar.apiKey,
            "/emails",
            { from: ayar.gonderen, to: [eposta], ...icerik },
            `bulten-onay-${n}`,
          );
          // Yanıt gövdesi alıcı adresini içerebilir: yalnızca durum kodu kaydedilir
          if (!res.ok) hataKaydet("api/bulten/eposta", new Error(`Resend yanıtı ${res.status}`));
        } catch (err) {
          hataKaydet("api/bulten/eposta", err);
        }
      });
    }
    return json({ ok: true });
  });
}
