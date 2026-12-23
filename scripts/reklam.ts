/**
 * Reklam başvuru kuyruğu ve sponsorlu alan süre kontrolü. Başvurular sitede hiçbir yerde yayınlanmaz; burada
 * okunur, e-postayla yanıtlanır, iş bitince silinir.
 *
 * Kullanım:
 *   vercel env pull .env.local --yes   (bir kez, veritabanı bilgilerini çeker)
 *   npm run reklam                     (başvuru kuyruğunu listeler)
 *   npm run reklam -- --sil <id>       (bir başvuruyu siler)
 *   npm run reklam -- --kontrol        (src/content/sponsorlar.ts: süresi dolan / yakında bitecek kayıtlar;
 *                                       veritabanı gerekmez; sorun varsa çıkış kodu 1)
 *   npm run reklam -- --yardim
 *
 * Not: Kayıtlar e-posta adresi içerir. Çıktıyı paylaşma, bir yere yapıştırma ya da log'a yönlendirme.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { Redis } from "@upstash/redis";

const yukle = (p: string) => import(pathToFileURL(join(process.cwd(), p)).href);

type Sponsor = { yer: string; hedef: string; marka: string; baslangic: string; bitis: string };
type SureDurumu = { sponsor: Sponsor; durum: "bitti" | "yakinda" | "baslamadi" };

if (process.argv.includes("--yardim")) {
  console.log("Kullanım:");
  console.log("  npm run reklam                  başvuru kuyruğunu listeler");
  console.log("  npm run reklam -- --sil <id>    bir başvuruyu siler");
  console.log("  npm run reklam -- --kontrol     sponsorlu alanların sürelerini denetler (veritabanı gerekmez)");
  console.log("  npm run reklam -- --yardim      bu yardım");
  process.exit(0);
}

if (process.argv.includes("--kontrol")) {
  const { sponsorlar } = (await yukle("src/content/sponsorlar.ts")) as { sponsorlar: readonly Sponsor[] };
  const { sureKontrolu, sponsorSorunlari, istanbulBugun } = (await yukle("src/lib/sponsor.ts")) as {
    sureKontrolu: (l: readonly Sponsor[], bugun: string, uyariGun?: number) => SureDurumu[];
    sponsorSorunlari: (s: Sponsor) => string[];
    istanbulBugun: () => string;
  };
  const bugun = istanbulBugun();
  console.log(`\n=== SPONSORLU ALANLAR (${sponsorlar.length}) · bugün ${bugun} ===`);
  const ad = (s: Sponsor) => `${s.marka} · ${s.yer}/${s.hedef} · ${s.baslangic} → ${s.bitis}`;
  let hata = false;
  for (const s of sponsorlar) {
    const sorunlar = sponsorSorunlari(s);
    if (sorunlar.length) {
      hata = true;
      console.log(`HATALI KAYIT  ${ad(s)}: ${sorunlar.join(", ")}`);
    }
  }
  const ETIKET = {
    bitti: "SÜRESİ DOLDU (listeden sil)",
    yakinda: "7 gün içinde bitiyor",
    baslamadi: "henüz başlamadı ama listede: şu an GÖSTERİLİYOR",
  };
  const durumlar = sureKontrolu(sponsorlar, bugun);
  for (const d of durumlar) console.log(`${ETIKET[d.durum].padEnd(48)} ${ad(d.sponsor)}`);
  if (durumlar.some((d) => d.durum !== "yakinda")) hata = true;
  if (!hata && durumlar.length === 0) console.log("Sorun yok.");
  console.log();
  process.exit(hata ? 1 : 0);
}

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
const KUYRUK = "reklam:kuyruk";

const silIndex = process.argv.indexOf("--sil");
if (silIndex !== -1) {
  const id = process.argv[silIndex + 1] ?? "";
  if (!/^[a-f0-9]{12}$/.test(id)) {
    console.error("Geçerli bir başvuru kimliği ver: npm run reklam -- --sil <12 haneli id>");
    process.exit(1);
  }
  const [silinen, cikarilan] = await redis.multi().del(`reklam:${id}`).lrem(KUYRUK, 0, id).exec();
  console.log(silinen || cikarilan ? `Silindi: ${id}` : `Bulunamadı: ${id}`);
  process.exit(0);
}

type Kayit = { id: string; marka: string; eposta: string; paket: string; site?: string; mesaj: string; t: number };

const { reklamPaketleri } = (await yukle("src/content/reklam-paketleri.ts")) as {
  reklamPaketleri: readonly { id: string; ad: string }[];
};
const paketAdi = (id: string) => reklamPaketleri.find((p) => p.id === id)?.ad ?? id;

const ids = await redis.lrange<string>(KUYRUK, 0, -1);
console.log(`\n=== REKLAM BAŞVURULARI (${ids.length}) ===`);
if (ids.length > 0) {
  const kayitlar = await redis.mget<(Kayit | null)[]>(...ids.map((id) => `reklam:${id}`));
  let suresiDolan = 0;
  kayitlar.forEach((k, i) => {
    if (!k) {
      suresiDolan++;
      return;
    }
    const tarih = new Date(k.t).toLocaleString("tr-TR", { dateStyle: "short", timeStyle: "short" });
    console.log(`\n[${ids[i]}] ${k.marka} · ${paketAdi(k.paket)} · ${tarih}`);
    console.log(`  E-posta: ${k.eposta}`);
    if (k.site) console.log(`  Site: ${k.site}`);
    console.log(`  ${k.mesaj.replace(/\n/g, "\n  ")}`);
  });
  if (suresiDolan) console.log(`\n(${suresiDolan} kaydın süresi dolmuş; kuyrukta yalnızca kimliği kaldı)`);
}
console.log("\nYanıtladığın ya da sonuçlanan başvuruyu --sil <id> ile kaldır.\n");
