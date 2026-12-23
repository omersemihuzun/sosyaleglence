/**
 * Bülten e-postaları: ayar doğrulama, Resend REST çağrısı, onay ve haftalık bülten şablonları (HTML + düz metin)
 * ve bülten içeriğinin sitedeki içerikten seçilmesi. Saf modül: ortam değişkenini kendisi okumaz (ayar nesnesi
 * dışarıdan verilir), "server-only" içermez; bu sayede `npm run bulten` betiği de aynı kodu kullanır.
 * İstemci bileşenleri bu dosyayı içe aktarmaz.
 *
 * Resend API: https://resend.com/docs/api-reference (POST /emails, POST /emails/batch: en fazla 100 e-posta,
 * varsayılan hız sınırı takım başına saniyede 10 istek, Idempotency-Key 24 saat).
 */
import { ONAY_SURESI_SAAT } from "./bulten";
import { gununSorusuIndeksi, istanbulGunu } from "./gunun-sorusu";
import { enYeniler, tarihParcalari } from "./yenilik";

export type BultenAyari = { apiKey: string; gonderen: string; gizli: string };

/** HMAC anahtarı en az bu kadar karakter olmalı (ör. `openssl rand -base64 48`). */
const GIZLI_MIN = 32;
const GONDEREN = /^(?:[^<>\r\n"]{1,80} <[^<>@\s]+@[^<>@\s]+\.[^<>@\s]+>|[^<>@\s]+@[^<>@\s]+\.[^<>@\s]+)$/;

/**
 * Üç değişken de tanımlı ve geçerliyse ayarı döner, değilse null: bülten tamamen kapalı (API 503, betik gönderemez).
 */
export function bultenAyari(env: Record<string, string | undefined>): BultenAyari | null {
  const apiKey = env.RESEND_API_KEY?.trim();
  const gonderen = env.BULTEN_GONDEREN?.trim();
  const gizli = env.BULTEN_GIZLI?.trim();
  if (!apiKey || !gonderen || !gizli) return null;
  if (gizli.length < GIZLI_MIN || !GONDEREN.test(gonderen)) return null;
  return { apiKey, gonderen, gizli };
}

const RESEND_API = "https://api.resend.com";
/** Resend toplu gönderim ucunun tek istekte kabul ettiği en fazla e-posta */
const TOPLU_MAKS = 100;

type Eposta = {
  from: string;
  to: string[];
  subject: string;
  html: string;
  text: string;
  headers?: Record<string, string>;
};

/**
 * Resend'e tek istek. Yanıtı olduğu gibi döner; hata ayrıntısı (gövde) çağıran tarafından kayda yazılmamalı:
 * doğrulama hataları alıcı adresini içerebilir.
 */
export function resendIstegi(
  apiKey: string,
  yol: "/emails" | "/emails/batch",
  govde: Eposta | Eposta[],
  idempotencyKey?: string,
): Promise<Response> {
  const headers: Record<string, string> = {
    Authorization: `Bearer ${apiKey}`,
    "Content-Type": "application/json",
    "User-Agent": "sosyaleglence-bulten/1",
  };
  if (idempotencyKey) headers["Idempotency-Key"] = idempotencyKey;
  return fetch(`${RESEND_API}${yol}`, {
    method: "POST",
    headers,
    body: JSON.stringify(govde),
    signal: AbortSignal.timeout(15_000),
  });
}

/** Diziyi en fazla `boyut` (varsayılan: toplu gönderim sınırı) elemanlı parçalara böler. */
export function parcala<T>(dizi: readonly T[], boyut = TOPLU_MAKS): T[][] {
  if (boyut < 1) throw new RangeError("Parça boyutu en az 1 olmalı");
  const out: T[][] = [];
  for (let i = 0; i < dizi.length; i += boyut) out.push(dizi.slice(i, i + boyut));
  return out;
}

/** Bağlantılar: sayfa (tarayıcıda açılır, düğmeyle onaylanır) ve RFC 8058 tek tık POST ucu. */
export function bultenBaglantilari(siteUrl: string, token: string) {
  const t = encodeURIComponent(token);
  return {
    onay: new URL(`/bulten/onay?t=${t}`, siteUrl).toString(),
    cikSayfasi: new URL(`/bulten/cik?t=${t}`, siteUrl).toString(),
    cikTekTik: new URL(`/api/bulten/cik?t=${t}`, siteUrl).toString(),
  };
}

/** RFC 2369 + RFC 8058: posta sağlayıcısının "Aboneliği iptal et" düğmesi bu adrese tek bir POST atar. */
export function cikisBasliklari(tekTikUrl: string): Record<string, string> {
  return {
    "List-Unsubscribe": `<${tekTikUrl}>`,
    "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
  };
}

// ---------------------------------------------------------------------------------------------------------------
// İçerik seçimi

type TestOzeti = { slug: string; title: string; summary: string; emoji: string; eklendi?: string };
type MakaleOzeti = { slug: string; title: string; excerpt: string; emoji: string; updated: string };
type SoruOzeti = { a: string; b: string; aEmoji: string; bEmoji: string };

type Kart = { baslik: string; ozet: string; emoji: string; url: string };

type BultenIcerigi = {
  /** "23 Aralık 2026" */
  tarih: string;
  yeniTest: Kart | null;
  digerTestler: Kart[];
  sorular: { gun: string; a: string; b: string; aEmoji: string; bEmoji: string }[];
  soruUrl: string;
  rehber: Kart | null;
  siteUrl: string;
};

const GUNLER = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];
const GUN_MS = 86_400_000;

/**
 * Haftalık bülten içeriği: en yeni test (+ iki tane daha), gönderim gününden başlayan yedi günün "günün sorusu"
 * ve en son güncellenen rehber yazısı. Zaman dışarıdan verilir; aynı girdi aynı bülteni üretir.
 */
export function bultenIcerigi(o: {
  testler: readonly TestOzeti[];
  makaleler: readonly MakaleOzeti[];
  sorular: readonly SoruOzeti[];
  simdiMs: number;
  siteUrl: string;
}): BultenIcerigi {
  const url = (yol: string) => new URL(yol, o.siteUrl).toString();
  const [ilk, ...digerleri] = enYeniler(o.testler, (t) => t.eklendi, 3);
  const testKarti = (t: TestOzeti): Kart => ({
    baslik: t.title,
    ozet: t.summary,
    emoji: t.emoji,
    url: url(`/testler/${t.slug}`),
  });
  const [makale] = enYeniler(o.makaleler, (m) => m.updated, 1);
  const bugun = istanbulGunu(o.simdiMs);
  const sorular =
    o.sorular.length === 0
      ? []
      : Array.from({ length: 7 }, (_, i) => {
          const gun = bugun + i;
          const s = o.sorular[gununSorusuIndeksi(gun, o.sorular.length)];
          return { gun: GUNLER[(gun + 4) % 7], a: s.a, b: s.b, aEmoji: s.aEmoji, bEmoji: s.bEmoji };
        });
  const p = tarihParcalari(new Date(bugun * GUN_MS).toISOString().slice(0, 10));
  return {
    tarih: p ? `${p.gun} ${p.ayUzun} ${p.yil}` : "",
    yeniTest: ilk ? testKarti(ilk) : null,
    digerTestler: digerleri.map(testKarti),
    sorular,
    soruUrl: url("/gunun-sorusu"),
    rehber: makale
      ? { baslik: makale.title, ozet: makale.excerpt, emoji: makale.emoji, url: url(`/rehber/${makale.slug}`) }
      : null,
    siteUrl: o.siteUrl,
  };
}

// ---------------------------------------------------------------------------------------------------------------
// Şablonlar: tablo tabanlı, satır içi stil (e-posta istemcileri <style> ve modern CSS'i güvenilir desteklemez).
// Takip pikseli ya da yönlendirmeli bağlantı yok; bağlantılar doğrudan siteye gider.

const RENK = { cherry: "#d7102f", plum: "#2b1030", plumSoft: "#5a3e5e", butter: "#ffe066", paper: "#fff7f3" };
const YAZI = "font-family:Arial,Helvetica,sans-serif;";

/** HTML'e girecek her metin buradan geçer */
export function kacis(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function dugme(url: string, etiket: string): string {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:20px 0 4px"><tr><td style="background:${RENK.cherry};border:2px solid ${RENK.plum};border-radius:12px"><a href="${kacis(url)}" style="${YAZI}display:inline-block;padding:14px 24px;font-size:17px;font-weight:bold;color:#ffffff;text-decoration:none">${kacis(etiket)}</a></td></tr></table>`;
}

function cerceve(o: { baslik: string; onMetin: string; govde: string; altBilgi: string }): string {
  return `<!DOCTYPE html>
<html lang="tr" dir="ltr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>${kacis(o.baslik)}</title>
</head>
<body style="margin:0;padding:0;background:${RENK.paper};color:${RENK.plum}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${kacis(o.onMetin)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${RENK.paper}">
<tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px">
<tr><td style="${YAZI}padding:0 4px 16px;font-size:24px;font-weight:bold;color:${RENK.plum}">sosyal<span style="color:${RENK.cherry}">eğlence</span></td></tr>
<tr><td style="background:#ffffff;border:2px solid ${RENK.plum};border-radius:16px;padding:28px 24px;${YAZI}font-size:16px;line-height:1.6;color:${RENK.plum}">
${o.govde}
</td></tr>
<tr><td style="${YAZI}padding:20px 4px 0;font-size:14px;line-height:1.6;color:${RENK.plumSoft}">
${o.altBilgi}
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
}

const h2 = (s: string) =>
  `<h2 style="${YAZI}margin:28px 0 8px;font-size:21px;line-height:1.3;color:${RENK.plum}">${kacis(s)}</h2>`;
const bag = (url: string, s: string) =>
  `<a href="${kacis(url)}" style="color:${RENK.cherry};font-weight:bold;text-decoration:underline">${kacis(s)}</a>`;

type HazirEposta = { subject: string; html: string; text: string };

/** Çift onay e-postası. Abonelik yalnızca bu bağlantı açılıp onaylandığında başlar. */
export function onayEpostasi(o: { onayUrl: string; siteUrl: string }): HazirEposta {
  const subject = "Bülten aboneliğini onayla";
  const gizlilik = new URL("/gizlilik#bulten", o.siteUrl).toString();
  const html = cerceve({
    baslik: subject,
    onMetin: "Haftalık bülteni almaya başlamak için tek bir adım kaldı.",
    govde: `<h1 style="${YAZI}margin:0 0 12px;font-size:26px;line-height:1.25;color:${RENK.plum}">Bir adım kaldı</h1>
<p style="margin:0">Sosyal Eğlence haftalık bültenine abone olmak için bu adres kullanıldı. Aboneliğini başlatmak için aşağıdaki düğmeye bas, açılan sayfada onayla.</p>
${dugme(o.onayUrl, "Aboneliğimi onayla")}
<p style="margin:12px 0 0;font-size:14px;color:${RENK.plumSoft}">Bağlantı ${ONAY_SURESI_SAAT} saat geçerli ve yalnızca bir kez kullanılabilir. Düğme çalışmazsa bu adresi tarayıcına yapıştır:<br><span style="word-break:break-all">${kacis(o.onayUrl)}</span></p>`,
    altBilgi: `<p style="margin:0">Bu isteği sen yapmadıysan bu e-postayı yok say: onaylanmayan kayıt ${ONAY_SURESI_SAAT} saat içinde kendiliğinden silinir ve sana bülten gönderilmez. Verilerini nasıl işlediğimiz: ${bag(gizlilik, "gizlilik")}.</p>`,
  });
  const text = [
    "Bir adım kaldı",
    "",
    "Sosyal Eğlence haftalık bültenine abone olmak için bu adres kullanıldı. Aboneliğini başlatmak için bu bağlantıyı aç ve sayfada onayla:",
    o.onayUrl,
    "",
    `Bağlantı ${ONAY_SURESI_SAAT} saat geçerli ve yalnızca bir kez kullanılabilir.`,
    "",
    `Bu isteği sen yapmadıysan bu e-postayı yok say: onaylanmayan kayıt ${ONAY_SURESI_SAAT} saat içinde kendiliğinden silinir ve sana bülten gönderilmez.`,
    `Gizlilik: ${gizlilik}`,
  ].join("\n");
  return { subject, html, text };
}

/** Haftalık bülten. `cikisUrl` alıcıya özel imzalı çıkış bağlantısıdır. */
export function bultenEpostasi(ic: BultenIcerigi, cikisUrl: string): HazirEposta {
  const subject = ic.yeniTest
    ? `Bu hafta: ${ic.yeniTest.baslik} ve 7 yeni ikilem`
    : "Bu haftanın testleri ve ikilemleri";
  const gizlilik = new URL("/gizlilik#bulten", ic.siteUrl).toString();
  const parcalar: string[] = [];
  const metin: string[] = [`Sosyal Eğlence bülteni · ${ic.tarih}`, ""];

  parcalar.push(
    `<p style="margin:0;font-size:14px;color:${RENK.plumSoft}">${kacis(ic.tarih)}</p>
<h1 style="${YAZI}margin:4px 0 0;font-size:28px;line-height:1.2;color:${RENK.plum}">Haftanın bülteni</h1>`,
  );

  if (ic.yeniTest) {
    const t = ic.yeniTest;
    parcalar.push(`${h2("Bu haftanın yeni testi")}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${RENK.butter};border:2px solid ${RENK.plum};border-radius:14px"><tr><td style="padding:18px 18px 14px;${YAZI}color:${RENK.plum}">
<p style="margin:0;font-size:20px;font-weight:bold;line-height:1.3"><span aria-hidden="true">${kacis(t.emoji)}</span> ${kacis(t.baslik)}</p>
<p style="margin:6px 0 0">${kacis(t.ozet)}</p>
${dugme(t.url, "Testi çöz")}
</td></tr></table>`);
    metin.push("BU HAFTANIN YENİ TESTİ", `${t.baslik}: ${t.ozet}`, t.url, "");
  }

  if (ic.digerTestler.length > 0) {
    parcalar.push(
      `<p style="margin:16px 0 4px;font-weight:bold">Yeni eklenen diğer testler</p><ul style="margin:0;padding-left:20px">${ic.digerTestler
        .map((t) => `<li style="margin:4px 0">${bag(t.url, t.baslik)}</li>`)
        .join("")}</ul>`,
    );
    metin.push("Yeni eklenen diğer testler:", ...ic.digerTestler.map((t) => `- ${t.baslik}: ${t.url}`), "");
  }

  if (ic.sorular.length > 0) {
    parcalar.push(`${h2("Bu haftanın soruları")}
<p style="margin:0 0 8px">Her gün yeni bir "Bunu mu O mu?" ikilemi. Hangisini seçersin?</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${ic.sorular
      .map(
        (s) =>
          `<tr><td style="${YAZI}padding:8px 0;border-top:1px solid #ecd9d6;font-size:15px"><strong>${kacis(s.gun)}:</strong> <span aria-hidden="true">${kacis(s.aEmoji)}</span> ${kacis(s.a)} <em>ya da</em> <span aria-hidden="true">${kacis(s.bEmoji)}</span> ${kacis(s.b)}?</td></tr>`,
      )
      .join("")}</table>
<p style="margin:10px 0 0">${bag(ic.soruUrl, "Bugünün sorusuna oy ver")}</p>`);
    metin.push(
      "BU HAFTANIN SORULARI",
      ...ic.sorular.map((s) => `- ${s.gun}: ${s.a} ya da ${s.b}?`),
      `Oy ver: ${ic.soruUrl}`,
      "",
    );
  }

  if (ic.rehber) {
    const r = ic.rehber;
    parcalar.push(`${h2("Yeni rehber yazısı")}
<p style="margin:0;font-weight:bold"><span aria-hidden="true">${kacis(r.emoji)}</span> ${kacis(r.baslik)}</p>
<p style="margin:6px 0 0">${kacis(r.ozet)}</p>
<p style="margin:10px 0 0">${bag(r.url, "Yazıyı oku")}</p>`);
    metin.push("YENİ REHBER YAZISI", `${r.baslik}: ${r.ozet}`, r.url, "");
  }

  const html = cerceve({
    baslik: subject,
    onMetin: ic.yeniTest
      ? `${ic.yeniTest.baslik}, haftanın soruları ve yeni rehber.`
      : "Haftanın testleri ve soruları.",
    govde: parcalar.join("\n"),
    altBilgi: `<p style="margin:0">Bu e-postayı Sosyal Eğlence haftalık bültenine abone olduğun için aldın. ${bag(cikisUrl, "Abonelikten çık")}: tek tıkla çıkarsın, e-posta adresin kalıcı olarak silinir.</p>
<p style="margin:8px 0 0">${bag(gizlilik, "Gizlilik")} · ${bag(ic.siteUrl, "sosyaleglence.com")}</p>`,
  });
  metin.push(
    "--",
    "Bu e-postayı Sosyal Eğlence haftalık bültenine abone olduğun için aldın.",
    `Abonelikten çık (e-posta adresin kalıcı olarak silinir): ${cikisUrl}`,
    `Gizlilik: ${gizlilik}`,
  );
  return { subject, html, text: metin.join("\n") };
}
