import { getTest } from "@/content/tests";
import { cleanName, COMPARE_TTL, newCompareCode, type CompareSession } from "@/lib/compare";
import { decodeScores, encodeScores } from "@/lib/scoring";
import { allowWrite, badRequest, ID, json, readJson, redisIle, tooMany } from "@/lib/server/redis";

const kullanilamaz = () => json({ error: "Karşılaştırma şu an kullanılamıyor" }, { status: 503 });

/** Karşılaştırma oturumu oluşturur: ilk kişinin skorlarıyla bir kod döner. */
export async function POST(request: Request) {
  const body = await readJson<{ slug?: unknown; s?: unknown; name?: unknown }>(request, 1024);
  const test = typeof body?.slug === "string" && ID.test(body.slug) ? getTest(body.slug) : undefined;
  const scores = test && typeof body?.s === "string" ? decodeScores(test, body.s) : null;
  if (!test || !scores) return badRequest();

  return redisIle("api/cift", kullanilamaz, async (redis) => {
    if (!(await allowWrite(request))) return tooMany();
    const code = newCompareCode();
    const session: CompareSession = {
      slug: test.slug,
      // Kanonik biçimde saklanır ("50.0" / " 50" gibi varyantlar değil)
      a: { s: encodeScores(test, scores), name: cleanName(body!.name) },
      createdAt: Date.now(),
    };
    await redis.set(`c:${code}`, session, { ex: COMPARE_TTL });
    return json({ code });
  });
}
