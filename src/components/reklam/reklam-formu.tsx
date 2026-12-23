"use client";

import Link from "next/link";
import { useId, useRef, useState, type FormEvent } from "react";
import { reklamPaketleri, tlFiyat } from "@/content/reklam-paketleri";
import { BASVURU_SINIR, basvuruDogrula, EPOSTA_MAKS, SITE_MAKS, type BasvuruAlani } from "@/lib/reklam-basvuru";

type Degerler = { marka: string; eposta: string; paket: string; site: string; mesaj: string };
type Hatalar = Partial<Record<BasvuruAlani, string>>;
type Durum = "bos" | "gonderiliyor" | "tamam";

const BOS: Degerler = { marka: "", eposta: "", paket: "", site: "", mesaj: "" };
const ALAN_SIRASI: BasvuruAlani[] = ["marka", "eposta", "paket", "site", "mesaj", "onay"];

const girdi =
  "mt-1.5 w-full rounded-xl border-2 border-plum bg-white px-4 py-3 text-base outline-none focus-visible:ring-4 focus-visible:ring-cherry/30 aria-[invalid=true]:border-cherry";

/** /reklam başvuru formu. Doğrulama `src/lib/reklam-basvuru.ts` ile sunucuyla ortak. */
export function ReklamFormu() {
  const id = useId();
  const [deger, setDeger] = useState<Degerler>(BOS);
  const [onay, setOnay] = useState(false);
  const [ek, setEk] = useState("");
  const [hatalar, setHatalar] = useState<Hatalar>({});
  const [genelHata, setGenelHata] = useState("");
  const [durum, setDurum] = useState<Durum>("bos");
  const tesekkurRef = useRef<HTMLHeadingElement>(null);

  const alanId = (a: BasvuruAlani) => `${id}-${a}`;
  const hataId = (a: BasvuruAlani) => `${id}-${a}-hata`;

  function ilkHatayaOdaklan(h: Hatalar) {
    const ilk = ALAN_SIRASI.find((a) => h[a]);
    if (ilk) document.getElementById(alanId(ilk))?.focus();
  }

  async function gonder(e: FormEvent) {
    e.preventDefault();
    if (durum === "gonderiliyor") return;
    setGenelHata("");
    const sonuc = basvuruDogrula({ ...deger, onay });
    if (!sonuc.ok) {
      setHatalar(sonuc.hatalar);
      ilkHatayaOdaklan(sonuc.hatalar);
      return;
    }
    setHatalar({});
    setDurum("gonderiliyor");
    try {
      const res = await fetch("/api/reklam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...sonuc.basvuru, onay: true, ek }),
      });
      if (res.ok) {
        setDurum("tamam");
        setDeger(BOS);
        setOnay(false);
        requestAnimationFrame(() => tesekkurRef.current?.focus());
        return;
      }
      const data = (await res.json().catch(() => null)) as { hatalar?: Hatalar } | null;
      if (res.status === 400 && data?.hatalar) {
        setHatalar(data.hatalar);
        ilkHatayaOdaklan(data.hatalar);
        setGenelHata("Bazı alanları düzeltmen gerekiyor.");
      } else if (res.status === 429) {
        setGenelHata("Kısa sürede çok fazla başvuru gönderildi. Bir saat sonra tekrar dene ya da bize e-posta yaz.");
      } else if (res.status === 503) {
        setGenelHata("Başvuru formu şu an çalışmıyor. Biraz sonra tekrar dene ya da bize e-posta yaz.");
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
          Teşekkürler, başvurun bize ulaştı!
        </h3>
        <p className="mt-3 text-lg leading-relaxed">
          Başvuruyu okuyup birkaç iş günü içinde yazdığın e-posta adresine dönüyoruz. Uygun bir alan ve takvim
          önerisiyle birlikte kesin teklifi orada paylaşacağız.
        </p>
        <button type="button" className="btn btn-secondary sticker sticker-press mt-6" onClick={() => setDurum("bos")}>
          Yeni başvuru
        </button>
      </div>
    );
  }

  const hataProps = (a: BasvuruAlani) =>
    hatalar[a] ? { "aria-invalid": true as const, "aria-describedby": hataId(a) } : { "aria-invalid": false as const };

  const hataMetni = (a: BasvuruAlani) =>
    hatalar[a] ? (
      <span id={hataId(a)} className="mt-1 block text-sm font-semibold text-cherry">
        {hatalar[a]}
      </span>
    ) : null;

  const etiket = (a: BasvuruAlani, metin: string, ipucu?: string) => (
    <>
      <label htmlFor={alanId(a)} className="font-display text-lg font-bold">
        {metin}
      </label>
      {ipucu && <span className="block text-sm text-plum-soft">{ipucu}</span>}
    </>
  );

  const degis = (a: keyof Degerler) => (e: { target: { value: string } }) =>
    setDeger({ ...deger, [a]: e.target.value });

  return (
    <form onSubmit={gonder} noValidate className="sticker space-y-6 bg-white p-5 sm:p-7">
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          {etiket("marka", "Firma ya da marka adı")}
          <input
            id={alanId("marka")}
            name="marka"
            type="text"
            value={deger.marka}
            maxLength={BASVURU_SINIR.marka[1]}
            autoComplete="organization"
            onChange={degis("marka")}
            className={girdi}
            {...hataProps("marka")}
          />
          {hataMetni("marka")}
        </div>
        <div>
          {etiket("eposta", "İletişim e-postası")}
          <input
            id={alanId("eposta")}
            name="eposta"
            type="email"
            inputMode="email"
            value={deger.eposta}
            maxLength={EPOSTA_MAKS}
            autoComplete="email"
            onChange={degis("eposta")}
            className={girdi}
            {...hataProps("eposta")}
          />
          {hataMetni("eposta")}
        </div>
      </div>

      <div>
        {etiket("paket", "İlgilendiğin paket")}
        <select
          id={alanId("paket")}
          name="paket"
          value={deger.paket}
          onChange={degis("paket")}
          className={girdi}
          {...hataProps("paket")}
        >
          <option value="">Seç…</option>
          {reklamPaketleri.map((p) => (
            <option key={p.id} value={p.id}>
              {p.ad} · aylık {tlFiyat(p.fiyat)}&apos;den
            </option>
          ))}
        </select>
        {hataMetni("paket")}
      </div>

      <div>
        {etiket("site", "Web sitesi (isteğe bağlı)", "https:// ile başlayan adres")}
        <input
          id={alanId("site")}
          name="site"
          type="url"
          inputMode="url"
          placeholder="https://"
          value={deger.site}
          maxLength={SITE_MAKS}
          autoComplete="url"
          onChange={degis("site")}
          className={girdi}
          {...hataProps("site")}
        />
        {hataMetni("site")}
      </div>

      <div>
        {etiket("mesaj", "Mesajın", "Ne tanıtmak istiyorsun, hangi dönemde, aklındaki bütçe ya da sorular")}
        <textarea
          id={alanId("mesaj")}
          name="mesaj"
          rows={6}
          value={deger.mesaj}
          maxLength={BASVURU_SINIR.mesaj[1]}
          onChange={degis("mesaj")}
          className={girdi}
          {...hataProps("mesaj")}
        />
        <span className="mt-1 block text-right text-xs text-plum-soft" aria-hidden>
          {deger.mesaj.length}/{BASVURU_SINIR.mesaj[1]}
        </span>
        {hataMetni("mesaj")}
      </div>

      <div>
        <label className="flex cursor-pointer items-start gap-3">
          <input
            id={alanId("onay")}
            name="onay"
            type="checkbox"
            checked={onay}
            onChange={(e) => setOnay(e.target.checked)}
            className="mt-1 size-5 shrink-0 accent-cherry"
            {...hataProps("onay")}
          />
          <span className="text-[15px] leading-relaxed">
            Yazdığım bilgilerin (firma adı, e-posta, web sitesi ve mesaj) başvurumu yanıtlamak ve sponsorluk görüşmesi
            yapmak amacıyla işlenmesini ve 180 gün saklanmasını kabul ediyorum.
          </span>
        </label>
        {hataMetni("onay")}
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

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          className="btn btn-lg btn-primary sticker sticker-press"
          disabled={durum === "gonderiliyor"}
        >
          {durum === "gonderiliyor" ? "Gönderiliyor…" : "Başvuruyu gönder"}
        </button>
      </div>
      <p className="min-h-5 text-sm font-semibold text-cherry" role="alert">
        {genelHata || (Object.keys(hatalar).length > 0 ? "Formda düzeltilmesi gereken alanlar var." : "")}
      </p>

      <p className="border-t-2 border-line pt-4 text-sm leading-relaxed text-plum-soft">
        <strong className="text-plum">Aydınlatma notu:</strong> Bu formla gönderdiğin bilgileri yalnızca başvurunu
        yanıtlamak ve olası sponsorluk görüşmesini yürütmek için kullanırız. Bilgiler en fazla 180 gün saklanır, sonra
        kendiliğinden silinir; üçüncü kişilerle paylaşılmaz, bültene ya da pazarlama listesine eklenmez. Daha erken
        silinmesini istersen bize yazman yeterli. Ayrıntılar{" "}
        <Link href="/gizlilik" className="font-semibold text-cherry underline">
          gizlilik sayfasında
        </Link>
        .
      </p>
    </form>
  );
}
