"use client";

import { useSearchParams } from "next/navigation";
import { useId, useRef, useState, type FormEvent } from "react";
import {
  ONERI_TURLERI,
  oneriDogrula,
  oneriTuruMu,
  SAYFA_MAKS,
  sayfaYolu,
  SINIR,
  type OneriAlani,
  type OneriTuru,
} from "@/lib/oneri";

type Degerler = Record<Exclude<OneriAlani, "tur">, string>;
type Hatalar = Partial<Record<OneriAlani, string>>;
type Durum = "bos" | "gonderiliyor" | "tamam";

const BOS: Degerler = { baslik: "", metin: "", a: "", b: "", sayfa: "", rumuz: "" };
const ALAN_SIRASI: OneriAlani[] = ["tur", "baslik", "a", "b", "sayfa", "metin", "rumuz"];

const girdi =
  "mt-1.5 w-full rounded-xl border-2 border-plum bg-white px-4 py-3 text-base outline-none focus-visible:ring-4 focus-visible:ring-cherry/30 aria-[invalid=true]:border-cherry";

const BASLIK_ETIKETI: Record<OneriTuru, string> = {
  test: "Testin konusu",
  eleme: "Eleme oyununun konusu",
  bmo: "",
  genel: "",
  duzeltme: "",
};

/**
 * Öneri formu. Adresteki `?tur=duzeltme&sayfa=/rehber/...` türü ve sayfayı ön doldurur ("Hata mı gördün?"
 * bağlantıları). `useSearchParams` kullandığı için sayfada bir Suspense sınırının içinde durmalıdır.
 */
export function OneriFormu() {
  const id = useId();
  const params = useSearchParams();
  const [tur, setTur] = useState<OneriTuru>(() => {
    const t = params.get("tur");
    return oneriTuruMu(t) ? t : "test";
  });
  const [deger, setDeger] = useState<Degerler>(() => ({
    ...BOS,
    // Yalnızca sitenin kendi yolu ön doldurulur; başka adres sessizce yok sayılır
    sayfa: params.get("tur") === "duzeltme" ? (sayfaYolu(params.get("sayfa")) ?? "") : "",
  }));
  const [ek, setEk] = useState("");
  const [hatalar, setHatalar] = useState<Hatalar>({});
  const [genelHata, setGenelHata] = useState("");
  const [durum, setDurum] = useState<Durum>("bos");
  const formRef = useRef<HTMLFormElement>(null);
  const tesekkurRef = useRef<HTMLHeadingElement>(null);

  const alanId = (a: OneriAlani) => `${id}-${a}`;
  const hataId = (a: OneriAlani) => `${id}-${a}-hata`;

  function ilkHatayaOdaklan(h: Hatalar) {
    const ilk = ALAN_SIRASI.find((a) => h[a]);
    if (!ilk) return;
    const el = ilk === "tur" ? formRef.current?.querySelector("input[name=tur]") : document.getElementById(alanId(ilk));
    (el as HTMLElement | null)?.focus();
  }

  async function gonder(e: FormEvent) {
    e.preventDefault();
    if (durum === "gonderiliyor") return;
    setGenelHata("");
    const sonuc = oneriDogrula({ tur, ...deger });
    if (!sonuc.ok) {
      setHatalar(sonuc.hatalar);
      ilkHatayaOdaklan(sonuc.hatalar);
      return;
    }
    setHatalar({});
    setDurum("gonderiliyor");
    try {
      const res = await fetch("/api/oneri", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...sonuc.oneri, ek }),
      });
      if (res.ok) {
        setDurum("tamam");
        setDeger(BOS);
        requestAnimationFrame(() => tesekkurRef.current?.focus());
        return;
      }
      const data = (await res.json().catch(() => null)) as { hatalar?: Hatalar } | null;
      if (res.status === 400 && data?.hatalar) {
        setHatalar(data.hatalar);
        ilkHatayaOdaklan(data.hatalar);
        setGenelHata("Bazı alanları düzeltmen gerekiyor.");
      } else if (res.status === 429) {
        setGenelHata("Kısa sürede çok fazla öneri gönderildi. Biraz ara verip bir saat sonra tekrar dene.");
      } else if (res.status === 503) {
        setGenelHata("Öneri kutumuz şu an kapalı. Fikrini kaybetme, biraz sonra tekrar dener misin?");
      } else {
        setGenelHata("Bir şeyler ters gitti. Lütfen biraz sonra tekrar dene.");
      }
    } catch {
      setGenelHata("Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.");
    }
    setDurum("bos");
  }

  if (durum === "tamam") {
    return (
      <div className="sticker animate-pop bg-butter p-6 sm:p-8">
        <h3 ref={tesekkurRef} tabIndex={-1} className="font-display text-3xl font-extrabold outline-none">
          {tur === "duzeltme" ? "Teşekkürler, bildirimin bize ulaştı! 🙏" : "Teşekkürler, fikrin bize ulaştı! 🎉"}
        </h3>
        <p className="mt-3 text-lg leading-relaxed">
          {tur === "duzeltme"
            ? "Bildirdiğin yeri kontrol edip gerekiyorsa hemen düzelteceğiz. Siteyi daha doğru tuttuğun için sağ ol."
            : "Her öneriyi tek tek okuyoruz. Beğendiklerimizi geliştirip siteye ekliyoruz; birkaç hafta sonra yeni testlere ve sorulara göz atmayı unutma."}
        </p>
        <button
          type="button"
          className="btn btn-secondary sticker sticker-press mt-6"
          onClick={() => {
            setDurum("bos");
            setTur("test");
          }}
        >
          Bir fikir daha gönder
        </button>
      </div>
    );
  }

  const hataProps = (a: OneriAlani) =>
    hatalar[a] ? { "aria-invalid": true as const, "aria-describedby": hataId(a) } : { "aria-invalid": false as const };

  const hataMetni = (a: OneriAlani) =>
    hatalar[a] ? (
      <span id={hataId(a)} className="mt-1 block text-sm font-semibold text-cherry">
        {hatalar[a]}
      </span>
    ) : null;

  const metinAlani = (a: "baslik" | "metin" | "a" | "b" | "sayfa", etiket: string, max: number, ipucu?: string) => {
    const uzun = a === "metin";
    const ortak = {
      id: alanId(a),
      name: a,
      value: deger[a],
      maxLength: max,
      autoComplete: "off",
      className: girdi,
      ...hataProps(a),
    };
    return (
      <div>
        <label htmlFor={alanId(a)} className="font-display text-lg font-bold">
          {etiket}
        </label>
        {ipucu && <span className="block text-sm text-plum-soft">{ipucu}</span>}
        {uzun ? (
          <textarea {...ortak} rows={5} onChange={(e) => setDeger({ ...deger, [a]: e.target.value })} />
        ) : (
          <input {...ortak} type="text" onChange={(e) => setDeger({ ...deger, [a]: e.target.value })} />
        )}
        <span className="mt-1 block text-right text-xs text-plum-soft" aria-hidden>
          {deger[a].length}/{max}
        </span>
        {hataMetni(a)}
      </div>
    );
  };

  return (
    <form ref={formRef} onSubmit={gonder} noValidate className="sticker space-y-6 bg-white p-5 sm:p-7">
      <fieldset {...(hatalar.tur ? { "aria-describedby": hataId("tur") } : {})}>
        <legend className="font-display text-lg font-bold">Ne önermek istiyorsun?</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {ONERI_TURLERI.map((t) => (
            <label
              key={t.id}
              className="flex cursor-pointer gap-3 rounded-xl border-2 border-line px-4 py-3 has-checked:border-plum has-checked:bg-blush has-focus-visible:ring-4 has-focus-visible:ring-cherry/30"
            >
              <input
                type="radio"
                name="tur"
                value={t.id}
                checked={tur === t.id}
                onChange={() => {
                  setTur(t.id);
                  setHatalar({});
                }}
                className="mt-1 size-4 accent-cherry"
              />
              <span>
                <span className="block font-semibold">{t.ad}</span>
                <span className="block text-sm text-plum-soft">{t.ipucu}</span>
              </span>
            </label>
          ))}
        </div>
        {hataMetni("tur")}
      </fieldset>

      {tur === "bmo" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {metinAlani("a", "Birinci seçenek", SINIR.secenek[1], "ör. Sabah kahvesi")}
          {metinAlani("b", "İkinci seçenek", SINIR.secenek[1], "ör. Sabah çayı")}
        </div>
      ) : tur === "genel" ? (
        metinAlani("metin", "Önerin", SINIR.metin[1], `En az ${SINIR.metin[0]} karakter`)
      ) : tur === "duzeltme" ? (
        <>
          {metinAlani(
            "sayfa",
            "Hangi sayfada? (isteğe bağlı)",
            SAYFA_MAKS,
            "Sitedeki sayfanın yolu, ör. /rehber/ghosting-nedir",
          )}
          {metinAlani(
            "metin",
            "Ne yanlış?",
            SINIR.metin[1],
            "Hatayı ve biliyorsan doğrusunu yaz: yanlış bilgi, yazım hatası, kırık bağlantı…",
          )}
        </>
      ) : (
        <>
          {metinAlani(
            "baslik",
            BASLIK_ETIKETI[tur],
            SINIR.baslik[1],
            tur === "test" ? "ör. Hangi dizi karakterisin?" : "ör. En iyi yol yemeği",
          )}
          {metinAlani("metin", "Biraz anlat (isteğe bağlı)", SINIR.metin[1], "Nasıl sorular olsun, sonuçlar ne olsun?")}
        </>
      )}

      <div>
        <label htmlFor={alanId("rumuz")} className="font-display text-lg font-bold">
          Rumuz (isteğe bağlı)
        </label>
        <span className="block text-sm text-plum-soft">
          Fikrini kullanırsak teşekkür ederken bu adı anabiliriz. Gerçek adını yazmak zorunda değilsin.
        </span>
        <input
          id={alanId("rumuz")}
          name="rumuz"
          type="text"
          value={deger.rumuz}
          maxLength={24}
          autoComplete="off"
          onChange={(e) => setDeger({ ...deger, rumuz: e.target.value })}
          className={girdi}
          {...hataProps("rumuz")}
        />
        {hataMetni("rumuz")}
      </div>

      {/* Bal küpü: ekran okuyuculardan ve klavyeden gizli; yalnızca botlar doldurur */}
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden>
        <label htmlFor={`${id}-ek`}>Bu alanı boş bırak</label>
        <input
          id={`${id}-ek`}
          name="ek"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={ek}
          onChange={(e) => setEk(e.target.value)}
        />
      </div>

      <p className="text-sm text-plum-soft">
        Bağlantı, e-posta ya da telefon gibi kişisel bilgiler ekleme. Öneriler yayımlanmadan önce elle okunur.
      </p>

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          className="btn btn-lg btn-primary sticker sticker-press"
          disabled={durum === "gonderiliyor"}
        >
          {durum === "gonderiliyor" ? "Gönderiliyor…" : "Öneriyi gönder"}
        </button>
      </div>
      <p className="min-h-5 text-sm font-semibold text-cherry" role="alert">
        {genelHata || (Object.keys(hatalar).length > 0 ? "Formda düzeltilmesi gereken alanlar var." : "")}
      </p>
    </form>
  );
}
