/**
 * Instagram/TikTok içerik kiti görselleri (next/og): günün sorusu (gönderi + story), test tanıtım karuseli,
 * sonuç profilleri karuseli. Marka dili: renkli zemin üstünde kalın mürdüm çerçeveli, sert ofset gölgeli
 * "çıkartma" panel; büyük ve telefonda uzaktan okunur tipografi. Fontlar loadOgFonts ile gelir.
 */
import type { ReactNode } from "react";
import type { Poll } from "@/content/polls";
import { MarkaYazisi } from "@/lib/og/og-brand";
import { TANITIM_SORU_SAYISI } from "@/lib/sosyal-kart";
import { SITE_HOST } from "@/lib/sosyal-metin";
import type { Question, Result, Test } from "@/lib/types";

const PLUM = "#2B1030";
const PLUM_SOFT = "#5A3E5E";
const PAPER = "#FFF7F3";
const CHERRY = "#D7102F";
const BUTTER = "#FFE066";
const BLUSH = "#FFD6DE";
const DISPLAY = "Display, DisplayExt";
const BODY = "Body, BodyExt";

/** Story'de Instagram arayüzünün (profil satırı, yanıt kutusu) kapladığı üst/alt bant: içerik buraya girmez. */
const STORY_GUVENLI = 250;

/** Kategori adının ilk harfini Türkçe kurallarıyla büyütür ("ilişki" → "İlişki"). */
const ilkHarfBuyuk = (s: string) => s.charAt(0).toLocaleUpperCase("tr") + s.slice(1);

function Zemin({ renk, story = false, children }: { renk: string; story?: boolean; children: ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        background: renk,
        padding: story ? `${STORY_GUVENLI}px 64px` : "64px 64px 76px",
        fontFamily: BODY,
        color: PLUM,
      }}
    >
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          background: PAPER,
          border: `8px solid ${PLUM}`,
          borderRadius: 56,
          boxShadow: `16px 18px 0 0 ${PLUM}`,
          padding: "52px 56px",
        }}
      >
        {children}
      </div>
    </div>
  );
}

/** Üst satır: marka solda, sağda küçük çıkartma etiket (tarih, "Soru 1/12" vb.). */
function Ust({ etiket }: { etiket: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <MarkaYazisi olcek={1.15} />
      <div
        style={{
          display: "flex",
          background: BUTTER,
          border: `5px solid ${PLUM}`,
          borderRadius: 999,
          boxShadow: `5px 6px 0 0 ${PLUM}`,
          padding: "10px 26px",
          fontFamily: DISPLAY,
          fontSize: 30,
          transform: "rotate(2deg)",
        }}
      >
        {etiket}
      </div>
    </div>
  );
}

/** Alt satır: solda çağrı (kiraz çıkartma), sağda site adı. */
function Alt({ cagri }: { cagri: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
      <div
        style={{
          display: "flex",
          background: CHERRY,
          color: PAPER,
          border: `6px solid ${PLUM}`,
          borderRadius: 999,
          boxShadow: `7px 8px 0 0 ${PLUM}`,
          padding: "16px 34px",
          fontFamily: DISPLAY,
          fontSize: 40,
          whiteSpace: "nowrap",
          transform: "rotate(-2deg)",
        }}
      >
        {cagri}
      </div>
      <div style={{ display: "flex", flexShrink: 0, marginLeft: 24, fontFamily: DISPLAY, fontSize: 32 }}>
        {SITE_HOST}
      </div>
    </div>
  );
}

function EmojiCikartma({
  emoji,
  boyut,
  zemin = BUTTER,
  aci = -6,
}: {
  emoji: string;
  boyut: number;
  zemin?: string;
  aci?: number;
}) {
  return (
    <div
      style={{
        width: boyut,
        height: boyut,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: zemin,
        border: `7px solid ${PLUM}`,
        borderRadius: Math.round(boyut * 0.24),
        boxShadow: `9px 10px 0 0 ${PLUM}`,
        fontSize: Math.round(boyut * 0.58),
        lineHeight: 1,
        transform: `rotate(${aci}deg)`,
      }}
    >
      {emoji}
    </div>
  );
}

/* ------------------------------------------------------------------ günün sorusu */

function Secenek({ emoji, metin, zemin, aci }: { emoji: string; metin: string; zemin: string; aci: number }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        background: zemin,
        border: `6px solid ${PLUM}`,
        borderRadius: 40,
        boxShadow: `10px 12px 0 0 ${PLUM}`,
        padding: "34px 40px",
        transform: `rotate(${aci}deg)`,
      }}
    >
      <div style={{ display: "flex", fontSize: 104, lineHeight: 1, marginRight: 32 }}>{emoji}</div>
      <div style={{ display: "flex", flex: 1, fontFamily: DISPLAY, fontSize: 56, lineHeight: 1.08, letterSpacing: -1 }}>
        {metin}
      </div>
    </div>
  );
}

/** "Bugünün sorusu": iki seçenek, "Yorumlara yaz 👇". Gönderi (1080×1350) ve story (1080×1920, güvenli boşluklu). */
export function GununSorusuKarti({ poll, tarih, story }: { poll: Poll; tarih: string; story: boolean }) {
  return (
    <Zemin renk={CHERRY} story={story}>
      <Ust etiket={tarih} />
      <div style={{ flex: 1 }} />
      <div
        style={{
          display: "flex",
          fontFamily: DISPLAY,
          fontSize: story ? 124 : 104,
          lineHeight: 0.95,
          letterSpacing: -3,
        }}
      >
        Bugünün sorusu
      </div>
      <div style={{ display: "flex", fontSize: 36, color: PLUM_SOFT, marginTop: 14 }}>Sen hangisini seçerdin?</div>
      <div style={{ flex: 1 }} />
      <Secenek emoji={poll.aEmoji} metin={poll.a} zemin="#FFFFFF" aci={-1.5} />
      <div style={{ display: "flex", justifyContent: "center", margin: story ? "34px 0" : "22px 0" }}>
        <div
          style={{
            display: "flex",
            background: BUTTER,
            border: `6px solid ${PLUM}`,
            borderRadius: 999,
            padding: "8px 34px",
            fontFamily: DISPLAY,
            fontSize: 40,
            transform: "rotate(-3deg)",
          }}
        >
          ya da
        </div>
      </div>
      <Secenek emoji={poll.bEmoji} metin={poll.b} zemin={BLUSH} aci={1.5} />
      <div style={{ flex: story ? 1.4 : 1 }} />
      <Alt cagri="Yorumlara yaz 👇" />
    </Zemin>
  );
}

/* ------------------------------------------------------------------ test tanıtım karuseli */

const baslikBoyu = (s: string) => (s.length <= 24 ? 104 : s.length <= 36 ? 88 : 74);

/** Karusel kapağı: emoji, test adı, özet, soru/sonuç sayısı. */
export function TanitimKapak({ test }: { test: Test }) {
  return (
    <Zemin renk={test.color}>
      <Ust etiket={`${ilkHarfBuyuk(test.category)} testi`} />
      <div style={{ flex: 1 }} />
      <EmojiCikartma emoji={test.emoji} boyut={210} />
      <div
        style={{
          display: "flex",
          fontFamily: DISPLAY,
          fontSize: baslikBoyu(test.title),
          lineHeight: 1,
          letterSpacing: -2,
          marginTop: 56,
        }}
      >
        {test.title}
      </div>
      <div style={{ display: "flex", fontSize: 38, lineHeight: 1.35, color: PLUM_SOFT, marginTop: 28 }}>
        {test.summary}
      </div>
      <div style={{ display: "flex", marginTop: 36 }}>
        {[`${test.questions.length} soru`, `${test.results.length} farklı sonuç`].map((s, i) => (
          <div
            key={s}
            style={{
              display: "flex",
              background: i === 0 ? "#FFFFFF" : BLUSH,
              border: `5px solid ${PLUM}`,
              borderRadius: 999,
              padding: "10px 26px",
              marginRight: 18,
              fontFamily: DISPLAY,
              fontSize: 32,
            }}
          >
            {s}
          </div>
        ))}
      </div>
      <div style={{ flex: 1 }} />
      <Alt cagri="Kaydır, ilk sorular 👉" />
    </Zemin>
  );
}

const HARFLER = ["A", "B", "C", "D", "E", "F"];

/** Karuselde bir soru: soru metni ve şıklar. "secim" formatında şıklar emojili ve daha büyük. */
export function TanitimSoru({ test, soru, sira }: { test: Test; soru: Question; sira: number }) {
  const secim = test.format === "secim";
  const toplamUzunluk = soru.text.length + soru.options.reduce((s, o) => s + o.text.length, 0);
  const sik = secim ? 46 : toplamUzunluk > 320 ? 31 : 34;
  const baslik = secim ? 74 : toplamUzunluk > 320 ? 48 : soru.text.length > 80 ? 52 : 58;
  return (
    <Zemin renk={test.color}>
      <Ust etiket={`Soru ${sira}/${test.questions.length}`} />
      <div style={{ flex: 1 }} />
      <div style={{ display: "flex", fontFamily: DISPLAY, fontSize: baslik, lineHeight: 1.08, letterSpacing: -1 }}>
        {soru.text}
      </div>
      <div style={{ display: "flex", flexDirection: "column", marginTop: 30 }}>
        {soru.options.map((o, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              background: i % 2 === 0 ? "#FFFFFF" : BLUSH,
              border: `5px solid ${PLUM}`,
              borderRadius: 28,
              boxShadow: `6px 7px 0 0 ${PLUM}`,
              padding: secim ? "16px 26px" : "16px 24px",
              marginTop: 18,
            }}
          >
            <div
              style={{
                width: 56,
                height: 56,
                flexShrink: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: BUTTER,
                border: `4px solid ${PLUM}`,
                borderRadius: 999,
                fontFamily: DISPLAY,
                fontSize: 28,
                marginRight: 22,
              }}
            >
              {HARFLER[i] ?? String(i + 1)}
            </div>
            {secim && o.emoji ? (
              <div style={{ display: "flex", fontSize: 62, lineHeight: 1, marginRight: 20 }}>{o.emoji}</div>
            ) : null}
            <div style={{ display: "flex", flex: 1, fontSize: sik, lineHeight: 1.25 }}>{o.text}</div>
          </div>
        ))}
      </div>
      <div style={{ flex: 1 }} />
      <Alt cagri="Yorumlara yaz 👇" />
    </Zemin>
  );
}

/** Son kart: "Sonucunu öğren" + test adresi. */
export function TanitimSon({ test }: { test: Test }) {
  return (
    <Zemin renk={test.color}>
      <Ust etiket={`+${Math.max(0, test.questions.length - TANITIM_SORU_SAYISI)} soru daha`} />
      <div style={{ flex: 1 }} />
      <div style={{ display: "flex", justifyContent: "center" }}>
        <EmojiCikartma emoji={test.emoji} boyut={190} aci={5} />
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          textAlign: "center",
          fontFamily: DISPLAY,
          fontSize: 120,
          lineHeight: 0.95,
          letterSpacing: -3,
          marginTop: 56,
        }}
      >
        Sonucunu öğren
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          textAlign: "center",
          fontSize: 38,
          color: PLUM_SOFT,
          marginTop: 22,
        }}
      >
        Testin tamamı ve sonucun burada:
      </div>
      <div style={{ display: "flex", justifyContent: "center", marginTop: 44 }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            background: BUTTER,
            border: `7px solid ${PLUM}`,
            borderRadius: 40,
            boxShadow: `10px 12px 0 0 ${PLUM}`,
            padding: "26px 40px",
            transform: "rotate(-2deg)",
          }}
        >
          <div style={{ display: "flex", fontFamily: DISPLAY, fontSize: 58, lineHeight: 1.05 }}>{SITE_HOST}</div>
          <div style={{ display: "flex", fontSize: 34, marginTop: 8 }}>{`/testler/${test.slug}`}</div>
        </div>
      </div>
      <div style={{ display: "flex", justifyContent: "center", fontSize: 34, marginTop: 44 }}>
        Bağlantı profilde 🔗 Sonucunu yorumlara yaz!
      </div>
      <div style={{ flex: 1 }} />
    </Zemin>
  );
}

/* ------------------------------------------------------------------ sonuç profilleri karuseli */

/** Sonuç karuseli kapağı: "Sen hangisisin?" + tüm sonuç tipleri çıkartma olarak. */
export function SonucKapak({ test }: { test: Test }) {
  return (
    <Zemin renk={test.color}>
      <Ust etiket={`${test.results.length} tip`} />
      <div style={{ flex: 1 }} />
      <div style={{ display: "flex", fontFamily: DISPLAY, fontSize: 124, lineHeight: 0.95, letterSpacing: -3 }}>
        Sen hangisisin?
      </div>
      <div style={{ display: "flex", fontSize: 40, color: PLUM_SOFT, marginTop: 18 }}>
        {`${test.emoji} ${test.title}`}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", marginTop: 34 }}>
        {test.results.map((r, i) => (
          <div
            key={r.id}
            style={{
              display: "flex",
              alignItems: "center",
              background: i % 3 === 0 ? "#FFFFFF" : i % 3 === 1 ? BLUSH : BUTTER,
              border: `5px solid ${PLUM}`,
              borderRadius: 999,
              boxShadow: `5px 6px 0 0 ${PLUM}`,
              padding: "10px 24px 10px 16px",
              margin: "18px 16px 0 0",
              transform: `rotate(${i % 2 === 0 ? -2 : 2}deg)`,
            }}
          >
            <div style={{ display: "flex", fontSize: 42, lineHeight: 1, marginRight: 12 }}>{r.emoji}</div>
            <div style={{ display: "flex", fontFamily: DISPLAY, fontSize: 32 }}>{r.name}</div>
          </div>
        ))}
      </div>
      <div style={{ flex: 1 }} />
      <Alt cagri="Kaydır, kendini bul 👉" />
    </Zemin>
  );
}

/** Tek sonuç tipi: emoji, ad, kısa açıklama. Zemin sonucun kendi rengi. */
export function SonucKarti({ test, result, sira }: { test: Test; result: Result; sira: number }) {
  return (
    <Zemin renk={result.color}>
      <Ust etiket={`${sira}/${test.results.length}`} />
      <div style={{ flex: 1 }} />
      <EmojiCikartma emoji={result.emoji} boyut={230} zemin={result.color} aci={-5} />
      <div
        style={{
          display: "flex",
          fontFamily: DISPLAY,
          fontSize: result.name.length <= 16 ? 108 : 86,
          lineHeight: 1,
          letterSpacing: -2,
          marginTop: 60,
        }}
      >
        {result.name}
      </div>
      <div style={{ display: "flex", fontSize: 44, lineHeight: 1.3, color: PLUM_SOFT, marginTop: 28 }}>
        {result.tagline}
      </div>
      <div style={{ display: "flex", fontSize: 32, marginTop: 34 }}>{`${test.emoji} ${test.title}`}</div>
      <div style={{ flex: 1 }} />
      <Alt cagri="Sen hangisisin? 👇" />
    </Zemin>
  );
}
