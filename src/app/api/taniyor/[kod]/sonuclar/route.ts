import { allow, json, readJson, redisIle, tooMany } from "@/lib/server/redis";
import { ozet, TANIYOR_KOD, type TaniyorOturum, type TaniyorSonuc } from "@/lib/taniyor";

const kullanilamaz = () => json({ error: "Bu oyun şu an kullanılamıyor" }, { status: 503 });

/** Kuran kişi sonuçları görür: { anahtar } gövdede (adreste değil; kayıtlara düşmesin). */
export async function POST(request: Request, ctx: RouteContext<"/api/taniyor/[kod]/sonuclar">) {
  const { kod } = await ctx.params;
  if (!TANIYOR_KOD.test(kod)) return json({ error: "Bulunamadı" }, { status: 404 });
  const body = await readJson<{ anahtar?: unknown }>(request, 256);
  if (typeof body?.anahtar !== "string" || !/^[a-f0-9]{32}$/.test(body.anahtar)) {
    return json({ error: "Yetkisiz" }, { status: 403 });
  }
  const anahtar = body.anahtar;

  return redisIle("api/taniyor/sonuclar", kullanilamaz, async (redis) => {
    if (!(await allow(request, "oku", 30))) return tooMany();
    // Oturum ve sonuç listesi tek turda; liste ancak anahtar doğrulanınca döner
    const [o, liste] = await redis
      .pipeline()
      .get<TaniyorOturum>(`tn:${kod}`)
      .lrange<TaniyorSonuc>(`tn:${kod}:sonuc`, 0, 19)
      .exec<[TaniyorOturum | null, TaniyorSonuc[] | null]>();
    if (!o) return json({ error: "Bu bağlantının süresi dolmuş" }, { status: 404 });
    if ((await ozet(anahtar)) !== o.sahip) return json({ error: "Yetkisiz" }, { status: 403 });
    return json({ ad: o.ad, sorular: o.sorular, cevaplar: o.cevaplar, sonuclar: liste ?? [] });
  });
}
