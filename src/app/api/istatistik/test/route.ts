import { getTest } from "@/content/tests";
import { allowWrite, badRequest, ID, json, readJson, redisIle, tekParametre, tooMany } from "@/lib/server/redis";

const kapali = () => json({ enabled: false });

/** Test sonuç dağılımı: hangi sonucu kaç kişi aldı. */
export async function GET(request: Request) {
  const slug = tekParametre(request, "slug");
  if (slug === null) return badRequest();
  const test = ID.test(slug) ? getTest(slug) : undefined;
  if (!test) return json({ error: "Test bulunamadı" }, { status: 404 });

  return redisIle("api/istatistik/test", kapali, async (redis) => {
    const raw = (await redis.hgetall<Record<string, number>>(`t:${slug}`)) ?? {};
    const total = Number(raw._n ?? 0);
    const results = Object.fromEntries(test.results.map((r) => [r.id, Number(raw[r.id] ?? 0)]));
    return json({ enabled: true, total, results }, { cache: 60 });
  });
}

export async function POST(request: Request) {
  const body = await readJson<{ slug?: unknown; result?: unknown }>(request);
  const test = typeof body?.slug === "string" && ID.test(body.slug) ? getTest(body.slug) : undefined;
  const result = body?.result;
  if (!test || typeof result !== "string" || !test.results.some((r) => r.id === result)) return badRequest();

  return redisIle("api/istatistik/test", kapali, async (redis) => {
    if (!(await allowWrite(request))) return tooMany();
    const key = `t:${test.slug}`;
    await redis.pipeline().hincrby(key, result, 1).hincrby(key, "_n", 1).exec();
    return json({ ok: true });
  });
}
