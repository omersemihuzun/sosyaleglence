import { getTest } from "@/content/tests";
import { allowWrite, badRequest, ID, json, readJson, redisIle, tooMany } from "@/lib/server/redis";
import { testSurum } from "@/lib/test-surum";

/**
 * Sürümlü şık sayaçlarının ömrü (her yazımda yenilenir). Sorular değişince sürüm anahtarı da değişir; eski
 * sürümün anahtarı artık yazılmadığı için bu süre sonunda kendiliğinden silinir, anahtar sayısı sonsuza büyümez.
 */
const SURUM_TTL = 60 * 60 * 24 * 400;

/**
 * Test hunisi (anonim, toplam sayaçlar):
 *  - basla: testi başlatan sayısı                      h:<slug> basla
 *  - birak: yarıda bırakılan soru (1'den başlar)        h:<slug> b<soru>
 *  - bitir: çözüm süresi + her sorudaki seçilen şık     h:<slug> sure_t/sure_n, s:<slug>:<sürüm> <soru>:<şık>
 * Raporlama: npm run rapor
 */
type Govde = { slug?: unknown; olay?: unknown; soru?: unknown; cevaplar?: unknown; sure?: unknown };

export async function POST(request: Request) {
  const body = await readJson<Govde>(request, 1024);
  const test = typeof body?.slug === "string" && ID.test(body.slug) ? getTest(body.slug) : undefined;
  if (!test || !body) return badRequest();
  const n = test.questions.length;
  const h = `h:${test.slug}`;
  const kapali = () => json({ enabled: false });

  if (body.olay === "basla") {
    return redisIle("api/istatistik/huni", kapali, async (redis) => {
      if (!(await allowWrite(request))) return tooMany();
      await redis.hincrby(h, "basla", 1);
      return json({ ok: true });
    });
  }
  if (body.olay === "birak") {
    const soru = Number(body.soru);
    if (!Number.isInteger(soru) || soru < 1 || soru > n) return json({ error: "Geçersiz soru" }, { status: 400 });
    return redisIle("api/istatistik/huni", kapali, async (redis) => {
      if (!(await allowWrite(request))) return tooMany();
      await redis.hincrby(h, `b${soru}`, 1);
      return json({ ok: true });
    });
  }
  if (body.olay === "bitir") {
    const c = body.cevaplar;
    const gecerli =
      Array.isArray(c) &&
      c.length === n &&
      c.every((oi, qi) => Number.isInteger(oi) && oi >= 0 && oi < test.questions[qi].options.length);
    if (!gecerli) return json({ error: "Geçersiz cevaplar" }, { status: 400 });
    const sure = Math.round(Number(body.sure));
    return redisIle("api/istatistik/huni", kapali, async (redis) => {
      if (!(await allowWrite(request))) return tooMany();
      const p = redis.pipeline();
      // Aşırı uç süreler (sekme açık unutuldu vb.) ortalamayı bozmasın
      if (Number.isFinite(sure) && sure >= 5 && sure <= 1800) p.hincrby(h, "sure_t", sure).hincrby(h, "sure_n", 1);
      const s = `s:${test.slug}:${testSurum(test)}`;
      (c as number[]).forEach((oi, qi) => p.hincrby(s, `${qi + 1}:${oi}`, 1));
      p.hincrby(s, "_n", 1).expire(s, SURUM_TTL);
      await p.exec();
      return json({ ok: true });
    });
  }
  return json({ error: "Bilinmeyen olay" }, { status: 400 });
}
