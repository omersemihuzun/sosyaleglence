import { polls } from "@/content/polls";
import { allowWrite, badRequest, ID, json, readJson, redisIle, tekParametre, tooMany } from "@/lib/server/redis";

const ids = new Set(polls.map((p) => p.id));
const kapali = () => json({ enabled: false });

/** GET ?id=cay-kahve -> { a, b } oy sayıları */
export async function GET(request: Request) {
  const id = tekParametre(request, "id");
  if (id === null) return badRequest();
  if (!ID.test(id) || !ids.has(id)) return json({ error: "Anket bulunamadı" }, { status: 404 });
  return redisIle("api/anket", kapali, async (redis) => {
    const raw = (await redis.hgetall<Record<string, number>>(`p:${id}`)) ?? {};
    return json({ enabled: true, a: Number(raw.a ?? 0), b: Number(raw.b ?? 0) }, { cache: 30 });
  });
}

/**
 * POST { id, choice } -> oy ver.
 * POST { id, choice, degistir: true } -> fikrini değiştir: diğer taraftan bir oy düşer, seçilen tarafa eklenir.
 */
export async function POST(request: Request) {
  const body = await readJson<{ id?: unknown; choice?: unknown; degistir?: unknown }>(request, 512);
  const id = body?.id;
  const choice = body?.choice;
  if (typeof id !== "string" || !ids.has(id) || (choice !== "a" && choice !== "b")) return badRequest();
  return redisIle("api/anket", kapali, async (redis) => {
    if (!(await allowWrite(request))) return tooMany();
    const key = `p:${id}`;
    const other = choice === "a" ? "b" : "a";
    const p = redis.pipeline();
    if (body!.degistir === true) p.hincrby(key, other, -1);
    p.hincrby(key, choice, 1).hgetall<Record<string, number>>(key);
    const res = await p.exec();
    const raw = (res[res.length - 1] ?? {}) as Record<string, number>;
    let a = Number(raw.a ?? 0);
    let b = Number(raw.b ?? 0);
    // Sayaç sıfırın altına inmesin (eş zamanlı değiştirmeler ya da kötüye kullanım)
    if (a < 0 || b < 0) {
      a = Math.max(0, a);
      b = Math.max(0, b);
      await redis.hset(key, { a, b });
    }
    return json({ enabled: true, a, b });
  });
}
