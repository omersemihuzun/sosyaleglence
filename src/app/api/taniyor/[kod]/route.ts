import { COMPARE_TTL } from "@/lib/compare";
import { allow, allowWrite, badRequest, json, readJson, redisIle, tooMany } from "@/lib/server/redis";
import {
  gecerliTahmin,
  puanla,
  TANIYOR_KOD,
  temizAd,
  type TaniyorDavet,
  type TaniyorOturum,
  type TaniyorSonuc,
} from "@/lib/taniyor";

const kullanilamaz = () => json({ error: "Bu oyun şu an kullanılamıyor" }, { status: 503 });
const bulunamadi = () => json({ error: "Bulunamadı" }, { status: 404 });

/** Davet: kurulan oyunun adı ve soruları. Cevaplar ASLA dönmez. */
export async function GET(request: Request, ctx: RouteContext<"/api/taniyor/[kod]">) {
  const { kod } = await ctx.params;
  if (!TANIYOR_KOD.test(kod)) return bulunamadi();
  return redisIle("api/taniyor/kod", kullanilamaz, async (redis) => {
    if (!(await allow(request, "oku", 30))) return tooMany();
    const o = await redis.get<TaniyorOturum>(`tn:${kod}`);
    if (!o) return json({ error: "Bu bağlantının süresi dolmuş ya da hiç oluşturulmamış" }, { status: 404 });
    const davet: TaniyorDavet = { ad: o.ad, sorular: o.sorular };
    return json(davet);
  });
}

/** Tahminleri gönder: puanı sunucu hesaplar, ancak o zaman doğru cevaplar açılır. Sonuç kurana görünür. */
export async function POST(request: Request, ctx: RouteContext<"/api/taniyor/[kod]">) {
  const { kod } = await ctx.params;
  if (!TANIYOR_KOD.test(kod)) return bulunamadi();
  const body = await readJson<{ ad?: unknown; tahminler?: unknown }>(request, 1024);
  if (!body || !gecerliTahmin(body.tahminler)) return badRequest();
  const tahminler = body.tahminler;

  return redisIle("api/taniyor/kod", kullanilamaz, async (redis) => {
    if (!(await allowWrite(request))) return tooMany();
    const key = `tn:${kod}`;
    // Oturum ve kalan ömrü tek turda
    const [o, ttl] = await redis.pipeline().get<TaniyorOturum>(key).ttl(key).exec<[TaniyorOturum | null, number]>();
    if (!o) return json({ error: "Bu bağlantının süresi dolmuş" }, { status: 404 });

    const puan = puanla(o.cevaplar, tahminler);
    const sonuc: TaniyorSonuc = { ad: temizAd(body.ad) || "İsimsiz", puan, toplam: o.cevaplar.length, at: Date.now() };
    // Son 20 deneme saklanır, oturumla birlikte silinir
    await redis
      .pipeline()
      .lpush(`${key}:sonuc`, sonuc)
      .ltrim(`${key}:sonuc`, 0, 19)
      .expire(`${key}:sonuc`, ttl > 0 ? ttl : COMPARE_TTL)
      .exec();
    return json({ puan, toplam: o.cevaplar.length, cevaplar: o.cevaplar });
  });
}
