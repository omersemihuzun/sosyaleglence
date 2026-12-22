import { getBracket } from "@/content/brackets";
import { allowWrite, badRequest, ID, json, readJson, redisIle, tekParametre, tooMany } from "@/lib/server/redis";

const kapali = () => json({ enabled: false });
type Sayac = Record<string, number> | null;

/**
 * Eleme turnuvası istatistikleri.
 * - b:{slug}:sampiyon  -> seçenek başına kaç kez şampiyon oldu (+ _n toplam oyun)
 * - b:{slug}:galibiyet -> seçenek başına kazanılan eşleşme
 * - b:{slug}:mac       -> seçenek başına oynanan eşleşme
 */
export async function GET(request: Request) {
  const slug = tekParametre(request, "slug");
  if (slug === null) return badRequest();
  const bracket = ID.test(slug) ? getBracket(slug) : undefined;
  if (!bracket) return json({ error: "Oyun bulunamadı" }, { status: 404 });

  return redisIle("api/istatistik/eleme", kapali, async (redis) => {
    // Üç hash tek HTTP turunda
    const [champ, wins, games] = await redis
      .pipeline()
      .hgetall<Record<string, number>>(`b:${slug}:sampiyon`)
      .hgetall<Record<string, number>>(`b:${slug}:galibiyet`)
      .hgetall<Record<string, number>>(`b:${slug}:mac`)
      .exec<[Sayac, Sayac, Sayac]>();
    const total = Number(champ?._n ?? 0);
    const items = bracket.items.map((i) => {
      const played = Number(games?.[i.id] ?? 0);
      const won = Number(wins?.[i.id] ?? 0);
      return {
        id: i.id,
        champion: Number(champ?.[i.id] ?? 0),
        winRate: played ? Math.round((won / played) * 100) : null,
      };
    });
    return json({ enabled: true, total, items }, { cache: 60 });
  });
}

export async function POST(request: Request) {
  const body = await readJson<{ slug?: unknown; picks?: unknown }>(request);
  const bracket = typeof body?.slug === "string" && ID.test(body.slug) ? getBracket(body.slug) : undefined;
  const picks = body?.picks;
  if (!bracket || !Array.isArray(picks) || picks.length !== bracket.items.length - 1) return badRequest();
  const ids = new Set(bracket.items.map((i) => i.id));
  const valid = picks.every(
    (p): p is [string, string] => Array.isArray(p) && p.length === 2 && ids.has(p[0]) && ids.has(p[1]) && p[0] !== p[1],
  );
  if (!valid) return json({ error: "Geçersiz eşleşme" }, { status: 400 });

  return redisIle("api/istatistik/eleme", kapali, async (redis) => {
    if (!(await allowWrite(request))) return tooMany();
    const champion = picks[picks.length - 1][0];
    const p = redis.pipeline();
    p.hincrby(`b:${bracket.slug}:sampiyon`, champion, 1);
    p.hincrby(`b:${bracket.slug}:sampiyon`, "_n", 1);
    for (const [winner, loser] of picks as [string, string][]) {
      p.hincrby(`b:${bracket.slug}:galibiyet`, winner, 1);
      p.hincrby(`b:${bracket.slug}:mac`, winner, 1);
      p.hincrby(`b:${bracket.slug}:mac`, loser, 1);
    }
    await p.exec();
    return json({ ok: true });
  });
}
