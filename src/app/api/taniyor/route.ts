import { taniyorSorulari } from "@/content/cift/taniyor";
import { COMPARE_TTL } from "@/lib/compare";
import { allowWrite, badRequest, json, readJson, redisIle, tooMany } from "@/lib/server/redis";
import { gecerliKurulum, ozet, temizAd, type TaniyorOturum, yeniTaniyorKodu } from "@/lib/taniyor";

const bilinen = new Set(taniyorSorulari.map((s) => s.id));
const kullanilamaz = () => json({ error: "Bu oyun şu an kullanılamıyor" }, { status: 503 });

/** Oyunu kur: { ad, sorular, cevaplar } -> { kod, anahtar }. Anahtar sadece kurana döner, sunucuda özeti saklanır. */
export async function POST(request: Request) {
  const body = await readJson<{ ad?: unknown; sorular?: unknown; cevaplar?: unknown }>(request, 2048);
  if (!body || !gecerliKurulum(body.sorular, body.cevaplar, bilinen)) return badRequest();

  return redisIle("api/taniyor", kullanilamaz, async (redis) => {
    if (!(await allowWrite(request))) return tooMany();
    const kod = yeniTaniyorKodu();
    const anahtar = yeniTaniyorKodu() + yeniTaniyorKodu();
    const oturum: TaniyorOturum = {
      ad: temizAd(body.ad) || "Sevgilin",
      sorular: body.sorular as string[],
      cevaplar: body.cevaplar as number[],
      sahip: await ozet(anahtar),
      createdAt: Date.now(),
    };
    await redis.set(`tn:${kod}`, oturum, { ex: COMPARE_TTL });
    return json({ kod, anahtar });
  });
}
