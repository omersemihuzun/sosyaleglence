import { describe, expect, it } from "vitest";
import { polls } from "@/content/polls";
import { tests } from "@/content/tests";
import { articles } from "@/content/articles";
import { EPOSTA_MAKS, epostaNormalize } from "./bulten";
import {
  bultenAyari,
  bultenBaglantilari,
  bultenEpostasi,
  bultenIcerigi,
  cikisBasliklari,
  kacis,
  onayEpostasi,
  parcala,
} from "./bulten-eposta";
import { aboneKimligi, tokenDogrula, tokenImzala } from "./bulten-token";

const GIZLI = "test-anahtari-en-az-otuz-iki-karakter-uzunlukta";
const BASKA_GIZLI = "baska-bir-anahtar-yine-otuz-iki-karakterden-uzun";

describe("epostaNormalize", () => {
  it("geçerli adresleri kırpıp küçük harfe çevirir", () => {
    expect(epostaNormalize("  Ayse.Yilmaz+bulten@Ornek.COM ")).toBe("ayse.yilmaz+bulten@ornek.com");
    expect(epostaNormalize("a@b.co")).toBe("a@b.co");
    expect(epostaNormalize("ali@alt.alan.com.tr")).toBe("ali@alt.alan.com.tr");
    expect(epostaNormalize("kisi@xn--eglence-z2a.com")).toBe("kisi@xn--eglence-z2a.com");
  });

  it("bozuk, tehlikeli ya da çok uzun adresleri reddeder", () => {
    for (const v of [
      "",
      "ayse",
      "ayse@",
      "@ornek.com",
      "ayse@ornek",
      "ayse@ornek.c",
      "ay se@ornek.com",
      ".ayse@ornek.com",
      "ayse.@ornek.com",
      "ay..se@ornek.com",
      "ayse@-ornek.com",
      "ayse@ornek..com",
      "ayşe@ornek.com",
      "ayse@örnek.com",
      "ayse@ornek.com\r\nBcc: kurban@ornek.com",
      "<ayse@ornek.com>",
      '"ayse"@ornek.com',
      "a@b@ornek.com",
    ])
      expect(epostaNormalize(v), v).toBeNull();
    for (const v of [undefined, null, 5, {}, ["a@b.co"]]) expect(epostaNormalize(v)).toBeNull();
  });

  it("uzunluk sınırı: toplam 254, yerel kısım 64", () => {
    const alan = `${"a".repeat(60)}.${"b".repeat(60)}.${"c".repeat(60)}.com`;
    const tam = `${"x".repeat(EPOSTA_MAKS - alan.length - 1)}@${alan}`;
    expect(tam.length).toBe(EPOSTA_MAKS);
    expect(epostaNormalize(tam)).toBeNull(); // yerel kısım 64'ten uzun
    const yerel64 = `${"x".repeat(64)}@ornek.com`;
    expect(epostaNormalize(yerel64)).toBe(yerel64);
    expect(epostaNormalize(`${"x".repeat(65)}@ornek.com`)).toBeNull();
    const uzunAlan = `aliveli@${"a".repeat(60)}.${"b".repeat(60)}.${"c".repeat(60)}.${"d".repeat(60)}.com`;
    expect(uzunAlan.length).toBeGreaterThan(EPOSTA_MAKS);
    expect(epostaNormalize(uzunAlan)).toBeNull();
  });
});

describe("bülten belirteci", () => {
  const k = "0123456789abcdef0123456789abcdef";
  const n = "aabbccddeeff00112233";
  const simdi = Date.UTC(2026, 11, 23, 12);
  const x = Math.floor(simdi / 1000) + 48 * 3600;

  it("imzalanan belirteç doğrulanır ve yükü döner; e-posta içermez", async () => {
    const t = await tokenImzala(GIZLI, { a: "onay", i: k, n, x });
    expect(t).toMatch(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
    expect(await tokenDogrula(GIZLI, t, "onay", simdi)).toEqual({ a: "onay", i: k, n, x });
    const cik = await tokenImzala(GIZLI, { a: "cik", i: k });
    expect(await tokenDogrula(GIZLI, cik, "cik", simdi)).toEqual({ a: "cik", i: k });
  });

  it("süresi dolan onay belirteci geçersiz", async () => {
    const t = await tokenImzala(GIZLI, { a: "onay", i: k, n, x });
    expect(await tokenDogrula(GIZLI, t, "onay", x * 1000)).not.toBeNull();
    expect(await tokenDogrula(GIZLI, t, "onay", x * 1000 + 1)).toBeNull();
  });

  it("kurcalanan yük ya da imza, başka anahtar ve başka amaç geçmez", async () => {
    const t = await tokenImzala(GIZLI, { a: "onay", i: k, n, x });
    const [govde, imza] = t.split(".");
    const sahteYuk = btoa(JSON.stringify({ a: "onay", i: k, n, x: x + 999_999 }))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
    expect(await tokenDogrula(GIZLI, `${sahteYuk}.${imza}`, "onay", simdi)).toBeNull();
    // İlk karakter: son karakterin bazı bitleri kod çözmede atıldığı için onu değiştirmek imzayı değiştirmeyebilir
    const ilkHarf = imza[0] === "A" ? "B" : "A";
    expect(await tokenDogrula(GIZLI, `${govde}.${ilkHarf}${imza.slice(1)}`, "onay", simdi)).toBeNull();
    expect(await tokenDogrula(BASKA_GIZLI, t, "onay", simdi)).toBeNull();
    expect(await tokenDogrula(GIZLI, t, "cik", simdi)).toBeNull();
    const cik = await tokenImzala(GIZLI, { a: "cik", i: k });
    expect(await tokenDogrula(GIZLI, cik, "onay", simdi)).toBeNull();
  });

  it("biçimsiz girdiler ve eksik alanlı onay belirteci reddedilir", async () => {
    for (const v of [undefined, null, 5, "", "abc", "a.b.c", "a".repeat(600) + ".b", "ğ.ş"])
      expect(await tokenDogrula(GIZLI, v, "onay", simdi)).toBeNull();
    // Süresiz ya da tek kullanımlık değeri olmayan onay belirteci imzalı olsa da geçmez
    expect(await tokenDogrula(GIZLI, await tokenImzala(GIZLI, { a: "onay", i: k, n }), "onay", simdi)).toBeNull();
    expect(await tokenDogrula(GIZLI, await tokenImzala(GIZLI, { a: "onay", i: k, x }), "onay", simdi)).toBeNull();
    // Kimlik biçimi dışındaki değer (ör. e-posta) kabul edilmez
    const kotu = await tokenImzala(GIZLI, { a: "cik", i: "ayse@ornek.com" });
    expect(await tokenDogrula(GIZLI, kotu, "cik", simdi)).toBeNull();
  });

  it("abone kimliği adrese göre sabit, anahtara bağlı ve adresi içermez", async () => {
    const a = await aboneKimligi(GIZLI, "ayse@ornek.com");
    expect(a).toMatch(/^[a-f0-9]{32}$/);
    expect(await aboneKimligi(GIZLI, "ayse@ornek.com")).toBe(a);
    expect(await aboneKimligi(GIZLI, "ali@ornek.com")).not.toBe(a);
    expect(await aboneKimligi(BASKA_GIZLI, "ayse@ornek.com")).not.toBe(a);
  });
});

describe("bultenAyari", () => {
  const tam = {
    RESEND_API_KEY: "re_123",
    BULTEN_GONDEREN: "Sosyal Eğlence <bulten@sosyaleglence.com>",
    BULTEN_GIZLI: GIZLI,
  };

  it("üç değişken de geçerliyse ayar döner", () => {
    expect(bultenAyari(tam)).toEqual({ apiKey: "re_123", gonderen: tam.BULTEN_GONDEREN, gizli: GIZLI });
    expect(bultenAyari({ ...tam, BULTEN_GONDEREN: "bulten@sosyaleglence.com" })).not.toBeNull();
  });

  it("eksik, kısa anahtar ya da bozuk gönderen: kapalı", () => {
    expect(bultenAyari({})).toBeNull();
    expect(bultenAyari({ ...tam, RESEND_API_KEY: " " })).toBeNull();
    expect(bultenAyari({ ...tam, BULTEN_GIZLI: "kisa" })).toBeNull();
    expect(bultenAyari({ ...tam, BULTEN_GONDEREN: "bulten" })).toBeNull();
    expect(bultenAyari({ ...tam, BULTEN_GONDEREN: "X <a@b.co>\r\nBcc: c@d.co" })).toBeNull();
  });
});

describe("e-posta şablonları", () => {
  const siteUrl = "https://sosyaleglence.com";
  const simdiMs = Date.UTC(2026, 11, 23, 9);

  it("bülten içeriği en yeni testi, yedi günün sorusunu ve en yeni rehberi seçer", () => {
    const ic = bultenIcerigi({ testler: tests, makaleler: articles, sorular: polls, simdiMs, siteUrl });
    const enYeniTarih = tests
      .map((t) => t.eklendi ?? "")
      .sort()
      .at(-1);
    expect(tests.find((t) => ic.yeniTest?.url.endsWith(`/testler/${t.slug}`))?.eklendi).toBe(enYeniTarih);
    expect(ic.digerTestler.length).toBeLessThanOrEqual(2);
    expect(ic.sorular).toHaveLength(7);
    expect(ic.sorular[0].gun).toBe("Çarşamba"); // 23 Aralık 2026
    expect(new Set(ic.sorular.map((s) => s.a)).size).toBe(7);
    const enYeniRehber = articles
      .map((a) => a.updated)
      .sort()
      .at(-1);
    expect(articles.find((a) => ic.rehber?.url.endsWith(`/rehber/${a.slug}`))?.updated).toBe(enYeniRehber);
    expect(ic.tarih).toBe("23 Aralık 2026");
  });

  it("bülten HTML'i erişilebilir, çıkış bağlantılı ve metni kaçışlı", () => {
    const ic = bultenIcerigi({
      testler: [
        { slug: "x", title: "<script>alert(1)</script>", summary: 'a "b" & c', emoji: "🧪", eklendi: "2026-12-20" },
      ],
      makaleler: [],
      sorular: [{ a: "Çay", b: "Kahve", aEmoji: "🍵", bEmoji: "☕" }],
      simdiMs,
      siteUrl,
    });
    const { cikSayfasi } = bultenBaglantilari(siteUrl, "abc.def");
    const { html, text, subject } = bultenEpostasi(ic, cikSayfasi);
    expect(html).toContain('<html lang="tr"');
    expect(html).toContain('role="presentation"');
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
    expect(html).toContain("a &quot;b&quot; &amp; c");
    expect(html).toContain(`href="${cikSayfasi}"`);
    expect(html).not.toMatch(/<img/);
    expect(text).toContain(cikSayfasi);
    expect(text).toContain("Çay ya da Kahve?");
    expect(subject).toContain("<script>alert(1)</script>"); // konu düz metindir, HTML değil
    expect(html).not.toContain("Yeni rehber yazısı");
  });

  it("onay e-postası onay bağlantısını ve süreyi içerir", () => {
    const { onay } = bultenBaglantilari(siteUrl, "abc.def");
    expect(onay).toBe("https://sosyaleglence.com/bulten/onay?t=abc.def");
    const e = onayEpostasi({ onayUrl: onay, siteUrl });
    expect(e.html).toContain(`href="${onay}"`);
    expect(e.text).toContain(onay);
    expect(e.text).toContain("48 saat");
  });

  it("tek tık çıkış başlıkları RFC 8058 biçiminde", () => {
    const { cikTekTik } = bultenBaglantilari(siteUrl, "abc.def");
    expect(cikTekTik).toBe("https://sosyaleglence.com/api/bulten/cik?t=abc.def");
    expect(cikisBasliklari(cikTekTik)).toEqual({
      "List-Unsubscribe": "<https://sosyaleglence.com/api/bulten/cik?t=abc.def>",
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    });
  });

  it("kacis ve parcala", () => {
    expect(kacis(`<a href="x">'&'</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;");
    expect(parcala([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(
      parcala(
        Array.from({ length: 250 }, (_, i) => i),
        100,
      ).map((p) => p.length),
    ).toEqual([100, 100, 50]);
    expect(parcala([], 100)).toEqual([]);
    expect(() => parcala([1], 0)).toThrow();
  });
});
