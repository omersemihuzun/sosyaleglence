/**
 * Öneri kuyruğu ve "Sıradaki test" oylaması: moderasyon aracı. Öneriler sitede hiçbir yerde yayınlanmaz;
 * burada okunur, beğenilenler elle içeriğe dönüştürülür.
 *
 * Kullanım:
 *   vercel env pull .env.local --yes   (bir kez, veritabanı bilgilerini çeker)
 *   npm run oneriler                   (kuyruğu ve oy sonuçlarını listeler)
 *   npm run oneriler -- --sil <id>     (bir öneriyi siler)
 */
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { Redis } from "@upstash/redis";

// .env.local'i basitçe oku (Next dışında otomatik yüklenmez)
const envFile = join(process.cwd(), ".env.local");
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)="?(.*?)"?$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}

const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
if (!url || !token) {
  console.error("Veritabanı bilgisi yok. Önce: vercel env pull .env.local --yes");
  process.exit(1);
}
const redis = new Redis({ url, token });
const KUYRUK = "oneri:kuyruk";

const silIndex = process.argv.indexOf("--sil");
if (silIndex !== -1) {
  const id = process.argv[silIndex + 1] ?? "";
  if (!/^[a-f0-9]{12}$/.test(id)) {
    console.error("Geçerli bir öneri kimliği ver: npm run oneriler -- --sil <12 haneli id>");
    process.exit(1);
  }
  const [silinen, cikarilan] = await redis.multi().del(`oneri:${id}`).lrem(KUYRUK, 0, id).exec();
  console.log(silinen || cikarilan ? `Silindi: ${id}` : `Bulunamadı: ${id}`);
  process.exit(0);
}

type Kayit = {
  id: string;
  tur: string;
  baslik?: string;
  metin?: string;
  a?: string;
  b?: string;
  rumuz?: string;
  t: number;
};
const TUR_ADI: Record<string, string> = {
  test: "Test fikri",
  bmo: "Bunu mu O mu",
  eleme: "Eleme oyunu",
  genel: "Genel öneri",
};

const ids = await redis.lrange<string>(KUYRUK, 0, -1);
console.log(`\n=== ÖNERİ KUYRUĞU (${ids.length}) ===`);
if (ids.length > 0) {
  const kayitlar = await redis.mget<(Kayit | null)[]>(...ids.map((id) => `oneri:${id}`));
  let suresiDolan = 0;
  kayitlar.forEach((k, i) => {
    if (!k) {
      suresiDolan++;
      return;
    }
    const tarih = new Date(k.t).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" });
    console.log(`\n[${ids[i]}] ${TUR_ADI[k.tur] ?? k.tur} · ${tarih}${k.rumuz ? ` · ${k.rumuz}` : ""}`);
    if (k.baslik) console.log(`  Başlık: ${k.baslik}`);
    if (k.a || k.b) console.log(`  Seçenekler: ${k.a} / ${k.b}`);
    if (k.metin) console.log(`  ${k.metin.replace(/\n/g, "\n  ")}`);
  });
  if (suresiDolan) console.log(`\n(${suresiDolan} kaydın süresi dolmuş; kuyrukta yalnızca kimliği kaldı)`);
}

const { siradakiAdaylar } = (await import(
  pathToFileURL(join(process.cwd(), "src/content/siradaki-testler.ts")).href
)) as { siradakiAdaylar: { id: string; baslik: string }[] };
const oylar = ((await redis.hgetall<Record<string, number>>("oy:siradaki")) ?? {}) as Record<string, number>;
const toplam = siradakiAdaylar.reduce((t, a) => t + Number(oylar[a.id] ?? 0), 0);
console.log(`\n=== SIRADAKİ TEST OYLAMASI (${toplam} oy) ===`);
for (const a of [...siradakiAdaylar].sort((x, y) => Number(oylar[y.id] ?? 0) - Number(oylar[x.id] ?? 0))) {
  const n = Number(oylar[a.id] ?? 0);
  const yuzde = toplam ? Math.round((n / toplam) * 100) : 0;
  console.log(`${a.baslik.padEnd(42)} ${String(n).padStart(5)} oy  %${yuzde}`);
}
const eski = Object.keys(oylar).filter((k) => !siradakiAdaylar.some((a) => a.id === k));
if (eski.length) console.log(`(listeden çıkarılmış adaylar: ${eski.map((k) => `${k} ${oylar[k]}`).join(", ")})`);
console.log();
