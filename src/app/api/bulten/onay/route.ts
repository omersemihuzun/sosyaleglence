import { aboneKimligi, tokenDogrula } from "@/lib/bulten-token";
import { anahtar, bultenKapali, bultenSunucuAyari, type AboneKaydi, type BekleyenKayit } from "@/lib/server/bulten";
import { allowWrite, badRequest, json, readJson, redisIle, tooMany } from "@/lib/server/redis";

const gecersiz = () =>
  json({ error: "Bağlantı geçersiz, süresi dolmuş ya da daha önce kullanılmış." }, { status: 410 });

/**
 * POST { t } -> { ok: true }: çift onayın ikinci adımı. Belirteç imzalı, 48 saat geçerli ve tek kullanımlık
 * (bekleyen kayıttaki rastgele değerle eşleşmeli; onaylanınca bekleyen kayıt silinir). Onaylanan adres aktif
 * aboneler kümesine girer; yalnızca e-posta, onay zamanı ve onay metni sürümü saklanır.
 *
 * Sayfa (/bulten/onay) bağlantı açılınca kendiliğinden onaylamaz, ziyaretçi düğmeye basar: e-posta
 * güvenlik tarayıcılarının bağlantıyı önceden açması abonelik başlatmasın.
 */
export async function POST(request: Request) {
  const ayar = bultenSunucuAyari();
  if (!ayar) return bultenKapali();
  const body = await readJson<{ t?: unknown }>(request, 1024);
  if (!body || typeof body !== "object" || Array.isArray(body)) return badRequest();
  const yuk = await tokenDogrula(ayar.gizli, body.t, "onay");
  if (!yuk) return gecersiz();

  return redisIle("api/bulten/onay", bultenKapali, async (redis) => {
    if (!(await allowWrite(request))) return tooMany();
    const bekleyen = await redis.get<BekleyenKayit>(anahtar.bekle(yuk.i));
    if (!bekleyen || bekleyen.n !== yuk.n || (await aboneKimligi(ayar.gizli, bekleyen.e)) !== yuk.i) {
      // Aynı bağlantıya ikinci kez basıldıysa abonelik zaten başlamıştır: sonuç aynı, hiçbir şey değişmez
      if ((await redis.exists(anahtar.abone(yuk.i))) > 0) return json({ ok: true });
      return gecersiz();
    }
    const abone: AboneKaydi = { e: bekleyen.e, t: Date.now(), s: bekleyen.s };
    await redis.multi().set(anahtar.abone(yuk.i), abone).sadd(anahtar.aboneler, yuk.i).del(anahtar.bekle(yuk.i)).exec();
    return json({ ok: true });
  });
}
