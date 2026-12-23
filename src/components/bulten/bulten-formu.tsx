"use client";

import Link from "next/link";
import { useId, useRef, useState, type FormEvent } from "react";
import { BULTEN_ACIK, EPOSTA_MAKS, epostaNormalize, ONAY_SURESI_SAAT } from "@/lib/bulten";

type Hatalar = { eposta?: string; onay?: string };
type Durum = "bos" | "gonderiliyor" | "tamam";

/**
 * Bülten kayıt formu (çift onayın ilk adımı). `koyu`: plum zeminli footer için açık renkli yazı.
 * `NEXT_PUBLIC_BULTEN_ACIK` kapalıyken hiçbir şey çizmez. Onay kutusu önceden işaretli gelmez; işaretlenmeden
 * gönderilemez. Başarı mesajı her durumda aynıdır (adresin zaten abone olup olmadığını söylemez).
 */
export function BultenFormu({ koyu = false }: { koyu?: boolean }) {
  const id = useId();
  const [eposta, setEposta] = useState("");
  const [onay, setOnay] = useState(false);
  const [ek, setEk] = useState("");
  const [hatalar, setHatalar] = useState<Hatalar>({});
  const [genelHata, setGenelHata] = useState("");
  const [durum, setDurum] = useState<Durum>("bos");
  const tamamRef = useRef<HTMLParagraphElement>(null);

  if (!BULTEN_ACIK) return null;

  const epostaId = `${id}-eposta`;
  const onayId = `${id}-onay`;

  function odaklan(h: Hatalar) {
    document.getElementById(h.eposta ? epostaId : onayId)?.focus();
  }

  async function gonder(e: FormEvent) {
    e.preventDefault();
    if (durum === "gonderiliyor") return;
    setGenelHata("");
    const h: Hatalar = {};
    if (!epostaNormalize(eposta)) h.eposta = "Geçerli bir e-posta adresi yaz.";
    if (!onay) h.onay = "Bülteni alabilmen için onay kutusunu işaretlemelisin.";
    setHatalar(h);
    if (h.eposta || h.onay) {
      odaklan(h);
      return;
    }
    setDurum("gonderiliyor");
    try {
      const res = await fetch("/api/bulten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ eposta, onay, ek }),
      });
      if (res.ok) {
        setDurum("tamam");
        setEposta("");
        setOnay(false);
        requestAnimationFrame(() => tamamRef.current?.focus());
        return;
      }
      const data = (await res.json().catch(() => null)) as { hatalar?: Hatalar } | null;
      if (res.status === 400 && data?.hatalar) {
        setHatalar(data.hatalar);
        odaklan(data.hatalar);
      } else if (res.status === 429) {
        setGenelHata("Kısa sürede çok fazla deneme yapıldı. Bir saat sonra tekrar dene.");
      } else if (res.status === 503) {
        setGenelHata("Bülten kaydı şu an kapalı. Biraz sonra tekrar dener misin?");
      } else {
        setGenelHata("Bir şeyler ters gitti. Lütfen biraz sonra tekrar dene.");
      }
    } catch {
      setGenelHata("Bağlantı kurulamadı. İnternetini kontrol edip tekrar dene.");
    }
    setDurum("bos");
  }

  const soluk = koyu ? "text-paper/80" : "text-plum-soft";
  const hataRengi = koyu ? "text-butter" : "text-cherry-dark";
  const baglanti = koyu ? "font-semibold text-butter underline" : "font-semibold text-cherry-dark underline";

  if (durum === "tamam") {
    return (
      <div role="status">
        <p ref={tamamRef} tabIndex={-1} className="font-display text-lg font-bold outline-none">
          Neredeyse tamam! E-postanı kontrol et.
        </p>
        <p className={`mt-1 text-sm leading-relaxed ${soluk}`}>
          Adres doğruysa bir onay bağlantısı gönderdik; {ONAY_SURESI_SAAT} saat geçerli. Bağlantıya tıklayıp onaylamadan
          bülten gelmez. Göremezsen gereksiz (spam) klasörüne de bak.
        </p>
        <button
          type="button"
          onClick={() => setDurum("bos")}
          className={`mt-2 inline-flex min-h-11 items-center text-sm pointer-fine:min-h-8 ${baglanti}`}
        >
          Başka bir adres yaz
        </button>
      </div>
    );
  }

  const hataProps = (a: keyof Hatalar) =>
    hatalar[a] ? { "aria-invalid": true as const, "aria-describedby": `${id}-${a}-hata` } : {};

  return (
    <form onSubmit={gonder} noValidate className="space-y-3">
      <div>
        <label htmlFor={epostaId} className="block text-sm font-semibold">
          E-posta adresin
        </label>
        <div className="mt-1.5 flex flex-col gap-2 sm:flex-row">
          <input
            id={epostaId}
            name="eposta"
            type="email"
            inputMode="email"
            autoComplete="email"
            spellCheck={false}
            maxLength={EPOSTA_MAKS}
            value={eposta}
            onChange={(e) => setEposta(e.target.value)}
            placeholder="ornek@eposta.com"
            className="min-h-11 w-full min-w-0 rounded-xl border-2 border-plum bg-white px-4 py-2 text-base text-plum outline-none placeholder:text-plum-soft/70 focus-visible:ring-4 focus-visible:ring-cherry/30 aria-[invalid=true]:border-cherry"
            {...hataProps("eposta")}
          />
          <button
            type="submit"
            disabled={durum === "gonderiliyor"}
            className="btn btn-primary sticker sticker-press shrink-0"
          >
            {durum === "gonderiliyor" ? "Gönderiliyor…" : "Abone ol"}
          </button>
        </div>
        {hatalar.eposta && (
          <span id={`${id}-eposta-hata`} className={`mt-1 block text-sm font-semibold ${hataRengi}`}>
            {hatalar.eposta}
          </span>
        )}
      </div>

      <div>
        <div className="flex items-start gap-2.5">
          <input
            id={onayId}
            name="onay"
            type="checkbox"
            checked={onay}
            onChange={(e) => setOnay(e.target.checked)}
            className="mt-1 size-5 shrink-0 accent-cherry"
            {...hataProps("onay")}
          />
          <label htmlFor={onayId} className="text-sm leading-relaxed">
            Haftalık bülteni almak istiyorum. E-postamın bu amaçla işlenmesine ilişkin{" "}
            <Link href="/gizlilik#bulten" className={baglanti}>
              aydınlatma metnini
            </Link>{" "}
            okudum.
          </label>
        </div>
        {hatalar.onay && (
          <span id={`${id}-onay-hata`} className={`mt-1 block text-sm font-semibold ${hataRengi}`}>
            {hatalar.onay}
          </span>
        )}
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

      <p className={`min-h-5 text-sm font-semibold ${hataRengi}`} role="alert">
        {genelHata}
      </p>
    </form>
  );
}
