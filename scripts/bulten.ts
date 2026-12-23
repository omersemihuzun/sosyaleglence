/**
 * Haftalık bülten: sitedeki içerikten (en yeni test, haftanın "günün sorusu" ikilemleri, en son güncellenen rehber)
 * HTML + düz metin e-posta üretir.
 *
 * Kullanım:
 *   npm run bulten               önizleme: bulten-onizleme/ klasörüne yazar, hiçbir şey göndermez
 *   npm run bulten -- --gonder   aktif abonelerin hepsine gönderir (Resend toplu gönderim)
 *
 * Gönderim için .env.local'de (vercel env pull .env.local --yes) Redis bilgileri ile RESEND_API_KEY,
 * BULTEN_GONDEREN ve BULTEN_GIZLI tanımlı olmalı. Ayrıntılar: docs/operasyon.md#haftalık-bülten
 *
 * Gizlilik: e-posta adresleri ekrana ya da dosyaya yazılmaz; yalnızca sayılar ve durum kodları yazılır.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import * as nodeModule from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { Redis } from "@upstash/redis";

const root = process.cwd();

// .env.local'i basitçe oku (Next dışında otomatik yüklenmez)
const envFile = join(root, ".env.local");
if (existsSync(envFile)) {
  for (const line of readFileSync(envFile, "utf8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)="?(.*?)"?$/);
    if (m && !process.env[m[1]]) process.env[m[1]] = m[2];
  }
}

// module.registerHooks Node 22.15+ ile geldi; projedeki @types/node 20 tipini içermediği için yerel tip
type Ctx = { parentURL?: string; importAttributes?: Record<string, string> };
type Next<T> = (specifierOrUrl: string, context: Ctx) => T;
const { registerHooks } = nodeModule as unknown as {
  registerHooks: (hooks: {
    resolve: (specifier: string, context: Ctx, next: Next<unknown>) => unknown;
    load: (url: string, context: Ctx, next: Next<unknown>) => unknown;
  }) => void;
};

// "@/x" -> src/x ve uzantısız göreli import'ları .ts/.tsx/.json olarak çöz (scripts/seo-kontrol.ts ile aynı)
registerHooks({
  resolve(specifier, context, next) {
    let spec = specifier;
    if (spec.startsWith("@/")) spec = pathToFileURL(join(root, "src", spec.slice(2))).href;
    const isPath = spec.startsWith("file:") || spec.startsWith(".");
    if (isPath && !/\.(ts|tsx|json|js|mjs)$/.test(spec)) {
      const base = new URL(spec, context.parentURL);
      for (const ext of [".ts", ".tsx", "/index.ts"]) {
        const candidate = new URL(base.href + ext);
        if (existsSync(candidate)) return next(candidate.href, context);
      }
    }
    return next(spec, context);
  },
  load(url, context, next) {
    if (url.endsWith(".json")) return next(url, { ...context, importAttributes: { type: "json" } });
    return next(url, context);
  },
});

const load = (p: string) => import(pathToFileURL(join(root, p)).href);
const { tests } = await load("src/content/tests/index.ts");
const { articles } = await load("src/content/articles/index.ts");
const { polls } = await load("src/content/polls.ts");
const { site } = await load("src/lib/site.ts");
const ep = (await load("src/lib/bulten-eposta.ts")) as typeof import("../src/lib/bulten-eposta");
const tk = (await load("src/lib/bulten-token.ts")) as typeof import("../src/lib/bulten-token");

const siteUrl: string = site.url;
const icerik = ep.bultenIcerigi({ testler: tests, makaleler: articles, sorular: polls, simdiMs: Date.now(), siteUrl });
const gonder = process.argv.includes("--gonder");

if (!gonder) {
  const ornek = ep.bultenBaglantilari(siteUrl, "ORNEK-BELIRTEC");
  const bulten = ep.bultenEpostasi(icerik, ornek.cikSayfasi);
  const onay = ep.onayEpostasi({ onayUrl: ornek.onay, siteUrl });
  const klasor = join(root, "bulten-onizleme");
  mkdirSync(klasor, { recursive: true });
  writeFileSync(join(klasor, "bulten.html"), bulten.html);
  writeFileSync(join(klasor, "bulten.txt"), `Konu: ${bulten.subject}\n\n${bulten.text}\n`);
  writeFileSync(join(klasor, "onay.html"), onay.html);
  console.log(`Konu: ${bulten.subject}`);
  console.log(`Önizleme yazıldı: ${join("bulten-onizleme", "bulten.html")}, bulten.txt, onay.html`);
  console.log("Göndermek için: npm run bulten -- --gonder");
  process.exit(0);
}

const ayar = ep.bultenAyari(process.env);
const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
if (!ayar || !url || !token) {
  console.error(
    "Gönderim için RESEND_API_KEY, BULTEN_GONDEREN, BULTEN_GIZLI (en az 32 karakter) ve Redis bilgileri gerekli.\n" +
      "Önce: vercel env pull .env.local --yes",
  );
  process.exit(1);
}
const redis = new Redis({ url, token });

type AboneKaydi = { e: string; t: number; s: string };

// Aktif abone kimlikleri (adres değil, anahtarlı özet)
const kimlikler: string[] = [];
let imlec = "0";
do {
  const [sonraki, parca] = await redis.sscan("bulten:aboneler", imlec, { count: 500 });
  imlec = String(sonraki);
  kimlikler.push(...parca.map(String));
} while (imlec !== "0");

if (kimlikler.length === 0) {
  console.log("Aktif abone yok, gönderilecek bir şey yok.");
  process.exit(0);
}
console.log(`${kimlikler.length} aktif abone. Konu: ${ep.bultenEpostasi(icerik, siteUrl).subject}`);

const bekle = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** Hata metninde adres varsa ekrana yazılmasın */
const maskele = (s: string) => s.replace(/[^\s"'<>()[\],;:]+@[^\s"'<>()[\],;:]+/g, "[eposta]").slice(0, 200);
const gun = new Date().toISOString().slice(0, 10);

async function ozet(s: string) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
  return Array.from(new Uint8Array(b).slice(0, 8), (x) => x.toString(16).padStart(2, "0")).join("");
}

let gonderilen = 0;
let eksik = 0;
const parcalar = ep.parcala(kimlikler);
for (const [no, parca] of parcalar.entries()) {
  const kayitlar = await redis.mget<(AboneKaydi | null)[]>(...parca.map((k) => `bulten:abone:${k}`));
  const epostalar = [];
  for (const [i, k] of parca.entries()) {
    const kayit = kayitlar[i];
    if (!kayit?.e) {
      // Kümede kalmış ama kaydı olmayan kimlik: temizle
      await redis.srem("bulten:aboneler", k);
      eksik++;
      continue;
    }
    const cikis = ep.bultenBaglantilari(siteUrl, await tk.tokenImzala(ayar.gizli, { a: "cik", i: k }));
    const posta = ep.bultenEpostasi(icerik, cikis.cikSayfasi);
    epostalar.push({ from: ayar.gonderen, to: [kayit.e], ...posta, headers: ep.cikisBasliklari(cikis.cikTekTik) });
  }
  if (epostalar.length === 0) continue;

  // Aynı gün aynı parça yeniden gönderilirse Resend 24 saat içinde ikinci kez göndermez
  const anahtar = `bulten-${gun}-${await ozet(parca.join(","))}`;
  for (let deneme = 1; ; deneme++) {
    const res = await ep.resendIstegi(ayar.apiKey, "/emails/batch", epostalar, anahtar);
    if (res.ok) {
      gonderilen += epostalar.length;
      console.log(`Parça ${no + 1}/${parcalar.length}: ${epostalar.length} e-posta gönderildi.`);
      break;
    }
    if (res.status === 429 && deneme < 4) {
      const sn = Number(res.headers.get("retry-after")) || 2 * deneme;
      console.log(`Hız sınırı (429), ${sn} sn bekleniyor…`);
      await bekle(sn * 1000);
      continue;
    }
    const govde = (await res.json().catch(() => null)) as { name?: string; message?: string } | null;
    console.error(
      `Parça ${no + 1} gönderilemedi: ${res.status} ${maskele(`${govde?.name ?? ""} ${govde?.message ?? ""}`)}`,
    );
    console.error(`Şimdiye kadar ${gonderilen} e-posta gönderildi. Aynı gün yeniden çalıştırmak güvenli.`);
    process.exit(1);
  }
  // Resend varsayılan sınırı saniyede 10 istek; parçalar arasında bekleyerek bunun çok altında kalınır
  if (no < parcalar.length - 1) await bekle(600);
}

console.log(`Bitti: ${gonderilen} e-posta gönderildi${eksik ? `, ${eksik} bozuk kayıt temizlendi` : ""}.`);
