/**
 * Sosyal medya gönderileri için otomatik açıklama metni ve hashtag üretimi. Saf fonksiyonlar: aynı içerik her zaman
 * aynı metni verir. Instagram açıklamada bağlantıya tıklanamadığı için adres düz yazılır, "bağlantı profilde" denir.
 */
import type { Poll } from "@/content/polls";
import type { Test } from "@/lib/types";

export const SITE_HOST = "sosyaleglence.com";

/** Instagram açıklama sınırı (TikTok daha geniş); üretilen metin bunu asla aşmamalı. */
export const ACIKLAMA_SINIRI = 2200;
const HASHTAG_EN_COK = 8;

export type SosyalMetin = { metin: string; hashtagler: string[] };

/**
 * Serbest metinden hashtag: Türkçe küçük harf, harf/rakam dışı her şey atılır ("Ne Kadar Kıskançsın?" →
 * "#nekadarkıskançsın"). Instagram Türkçe karakterli etiketleri destekler. Boş kalırsa null.
 */
export function hashtagYap(s: string): string | null {
  const govde = s
    .toLocaleLowerCase("tr")
    .normalize("NFC")
    .replace(/[^\p{L}\p{N}]+/gu, "");
  return govde ? `#${govde}` : null;
}

/** Genel yedek etiketler: aday listesi kısa kalırsa sayıyı 5'in üstüne tamamlar (birim testi denetler). */
const YEDEK = ["#sosyaleglence", "#keşfet", "#eğlence", "#test", "#türkiye"];

/** Tekrarları atar, en çok 8 etiket; eksikse yedeklerle en az 5'e tamamlar. */
function etiketleriDuzenle(adaylar: (string | null)[]): string[] {
  const out: string[] = [];
  for (const e of [...adaylar, ...YEDEK]) {
    if (!e || out.includes(e)) continue;
    out.push(e);
    if (out.length === HASHTAG_EN_COK) break;
  }
  return out;
}

const TEST_KATEGORI: Record<Test["category"], string[]> = {
  ilişki: ["#ilişki", "#ilişkitesti", "#sevgili", "#aşk"],
  kişilik: ["#kişiliktesti", "#kendinitanı", "#kişilik"],
  arkadaşlık: ["#arkadaşlık", "#arkadaş", "#kişiliktesti"],
};

const ANKET_KATEGORI: Record<Poll["category"], string[]> = {
  ilişki: ["#ilişki", "#sevgili"],
  hayat: ["#hayat", "#sohbet"],
  yemek: ["#yemek", "#lezzet"],
  eğlence: ["#eğlence", "#oyun"],
};

/** Bundan uzun başlık etiketi okunmuyor ve kimse aramıyor ("#kahvesiparişiniverruhyaşınısöyleyelim"): atlanır. */
const BASLIK_ETIKETI_EN_COK = 24;

function testEtiketleri(test: Test): string[] {
  const baslik = hashtagYap(test.title);
  return etiketleriDuzenle([
    "#sosyaleglence",
    baslik && baslik.length <= BASLIK_ETIKETI_EN_COK ? baslik : null,
    ...TEST_KATEGORI[test.category],
  ]);
}

/** Açıklama + hashtag'ler tek parça: kopyala-yapıştır için. */
export function tamMetin(m: SosyalMetin): string {
  return `${m.metin}\n\n${m.hashtagler.join(" ")}`;
}

/** Günün sorusu gönderisi / story'si. */
export function gununSorusuMetni(poll: Poll, host = SITE_HOST): SosyalMetin {
  const metin = [
    "Bugünün sorusu 🤔",
    "",
    `${poll.aEmoji} ${poll.a}`,
    "ya da",
    `${poll.bEmoji} ${poll.b}`,
    "",
    "Sen hangisini seçerdin? Cevabını yorumlara yaz 👇",
    `Herkesin ne seçtiğini görmek için: ${host}/gunun-sorusu (bağlantı profilde)`,
  ].join("\n");
  return {
    metin,
    hashtagler: etiketleriDuzenle([
      "#gününsorusu",
      "#bunumuomu",
      "#hangisi",
      "#sosyaleglence",
      ...ANKET_KATEGORI[poll.category],
    ]),
  };
}

/** Test tanıtım karuseli: kapak + ilk sorular + "Sonucunu öğren". */
export function testTanitimMetni(test: Test, host = SITE_HOST): SosyalMetin {
  const metin = [
    `${test.emoji} ${test.title}`,
    "",
    test.summary,
    "",
    `${test.questions.length} soru, ${test.results.length} farklı sonuç. Kaydır, ilk sorulara bak: sen hangisini seçerdin? 👉`,
    "",
    `Sonucunu öğren: ${host}/testler/${test.slug} (bağlantı profilde)`,
    "Çıkan sonucu yorumlara yaz, arkadaşını etiketle 👇",
  ].join("\n");
  return { metin, hashtagler: testEtiketleri(test) };
}

/** Sonuç profilleri karuseli: "Sen hangisisin?" */
export function sonucKaruseliMetni(test: Test, host = SITE_HOST): SosyalMetin {
  const metin = [
    `${test.title.replace(/[?!.]+$/, "")}: sen hangisisin? ${test.emoji}`,
    "",
    ...test.results.map((r) => `${r.emoji} ${r.name}`),
    "",
    "Kaydır, kendini bul ve yorumlara yaz 👇 Arkadaşını da etiketle, o hangisi?",
    `Testi çöz, kesin sonucunu öğren: ${host}/testler/${test.slug} (bağlantı profilde)`,
  ].join("\n");
  return { metin, hashtagler: testEtiketleri(test) };
}
