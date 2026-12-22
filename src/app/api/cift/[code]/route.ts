import { getTest } from "@/content/tests";
import { cleanName, COMPARE_CODE, COMPARE_TTL, type CompareSession } from "@/lib/compare";
import { decodeScores, encodeScores } from "@/lib/scoring";
import { allow, allowWrite, badRequest, json, readJson, redisIle, tooMany } from "@/lib/server/redis";

const kullanilamaz = () => json({ error: "Karşılaştırma şu an kullanılamıyor" }, { status: 503 });
const bulunamadi = () => json({ error: "Bulunamadı" }, { status: 404 });

export async function GET(request: Request, ctx: RouteContext<"/api/cift/[code]">) {
  const { code } = await ctx.params;
  if (!COMPARE_CODE.test(code)) return bulunamadi();
  return redisIle("api/cift/kod", kullanilamaz, async (redis) => {
    // Kod deneyerek başkalarının sonuçlarını taramayı zorlaştır
    if (!(await allow(request, "oku", 30))) return tooMany();
    const session = await redis.get<CompareSession>(`c:${code}`);
    if (!session) return json({ error: "Bu bağlantının süresi dolmuş ya da hiç oluşturulmamış" }, { status: 404 });
    return json(session);
  });
}

/** İkinci kişi sonucunu ekler. Oturum başına bir kez. */
export async function POST(request: Request, ctx: RouteContext<"/api/cift/[code]">) {
  const { code } = await ctx.params;
  if (!COMPARE_CODE.test(code)) return bulunamadi();
  const body = await readJson<{ s?: unknown; name?: unknown }>(request, 1024);
  if (typeof body?.s !== "string") return badRequest();
  const raw = body.s;

  return redisIle("api/cift/kod", kullanilamaz, async (redis) => {
    if (!(await allowWrite(request))) return tooMany();
    const key = `c:${code}`;
    // Oturum ve kalan ömrü tek turda
    const [session, ttl] = await redis
      .pipeline()
      .get<CompareSession>(key)
      .ttl(key)
      .exec<[CompareSession | null, number]>();
    if (!session) return json({ error: "Bu bağlantının süresi dolmuş" }, { status: 404 });
    const test = getTest(session.slug);
    const scores = test ? decodeScores(test, raw) : null;
    if (!test || !scores) return badRequest();
    if (session.b) return json({ error: "Bu karşılaştırma zaten tamamlanmış" }, { status: 409 });

    const kalan = ttl > 0 ? ttl : COMPARE_TTL;
    // Aynı anda iki ikinci kişi gelirse yalnızca ilki yazabilsin (atomik kilit; oturumla aynı anda silinir)
    const kilit = await redis.set(`${key}:b`, 1, { nx: true, ex: kalan });
    if (kilit !== "OK") return json({ error: "Bu karşılaştırma zaten tamamlanmış" }, { status: 409 });

    const updated: CompareSession = { ...session, b: { s: encodeScores(test, scores), name: cleanName(body.name) } };
    await redis.set(key, updated, { ex: kalan });
    return json(updated);
  });
}
