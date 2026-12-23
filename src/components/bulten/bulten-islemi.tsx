"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type Tur = "onay" | "cik";
type Durum = "hazir" | "isleniyor" | "tamam" | "gecersiz" | "hata";

const METIN: Record<Tur, { dugme: string; aciklama: string; tamam: string; tamamAciklama: string }> = {
  onay: {
    dugme: "Aboneliğimi onayla",
    aciklama: "Haftalık bülteni almaya başlamak için aşağıdaki düğmeye bas.",
    tamam: "Aboneliğin başladı! 🎉",
    tamamAciklama:
      "Haftada bir e-posta gelecek: yeni test, haftanın soruları ve yeni rehber yazısı. Her e-postanın altındaki bağlantıyla tek tıkla çıkabilirsin.",
  },
  cik: {
    dugme: "Abonelikten çık",
    aciklama: "Bülteni artık almak istemiyorsan aşağıdaki düğmeye bas. E-posta adresin kalıcı olarak silinir.",
    tamam: "Abonelikten çıktın",
    tamamAciklama: "E-posta adresin listemizden kalıcı olarak silindi; sana bir daha bülten gönderilmeyecek.",
  },
};

/**
 * E-postadaki bağlantının açtığı sayfa: belirteci adresten okur, kendiliğinden işlem yapmaz, düğmeye basılınca
 * ilgili uca gönderir (e-posta güvenlik tarayıcıları bağlantıyı önceden açtığında onay/çıkış tetiklenmesin).
 * Belirteç okununca adres çubuğundan silinir (geçmişe, yer imlerine ve analitik kayıtlarına girmesin).
 * `useSearchParams` kullandığı için sayfada bir Suspense sınırının içinde durmalıdır.
 */
export function BultenIslemi({ tur }: { tur: Tur }) {
  const params = useSearchParams();
  const [token] = useState(() => params.get("t") ?? "");
  const [durum, setDurum] = useState<Durum>(token ? "hazir" : "gecersiz");
  const baslikRef = useRef<HTMLHeadingElement>(null);
  const m = METIN[tur];

  useEffect(() => {
    if (params.has("t")) window.history.replaceState(null, "", window.location.pathname);
  }, [params]);

  async function islem() {
    if (durum === "isleniyor") return;
    setDurum("isleniyor");
    try {
      const res =
        tur === "onay"
          ? await fetch("/api/bulten/onay", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ t: token }),
            })
          : await fetch(`/api/bulten/cik?t=${encodeURIComponent(token)}`, { method: "POST" });
      setDurum(res.ok ? "tamam" : res.status === 400 || res.status === 410 ? "gecersiz" : "hata");
    } catch {
      setDurum("hata");
    }
    requestAnimationFrame(() => baslikRef.current?.focus());
  }

  if (durum === "tamam" || durum === "gecersiz") {
    const tamam = durum === "tamam";
    return (
      <div className={`sticker p-6 sm:p-8 ${tamam ? "animate-pop bg-butter" : "bg-white"}`}>
        <h2 ref={baslikRef} tabIndex={-1} className="font-display text-3xl font-extrabold outline-none">
          {tamam ? m.tamam : "Bu bağlantı çalışmıyor"}
        </h2>
        <p className="mt-3 text-lg leading-relaxed">
          {tamam
            ? m.tamamAciklama
            : tur === "onay"
              ? "Bağlantı eksik, süresi dolmuş (48 saat) ya da daha önce kullanılmış olabilir. Bülten sayfasından yeniden kayıt olabilirsin."
              : "Bağlantı eksik ya da bozuk görünüyor. E-postadaki bağlantının tamamını açtığından emin ol ya da bize yaz, adresini elle silelim."}
        </p>
        <p className="mt-6 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-secondary sticker sticker-press">
            Ana sayfaya dön
          </Link>
          {!tamam && tur === "onay" && (
            <Link href="/bulten" className="btn btn-primary sticker sticker-press">
              Yeniden kayıt ol
            </Link>
          )}
          {!tamam && tur === "cik" && (
            <Link href="/iletisim" className="btn btn-primary sticker sticker-press">
              Bize yaz
            </Link>
          )}
        </p>
      </div>
    );
  }

  return (
    <div className="sticker bg-white p-6 sm:p-8">
      <h2 ref={baslikRef} tabIndex={-1} className="font-display text-2xl font-bold outline-none">
        {m.aciklama}
      </h2>
      <button
        type="button"
        onClick={islem}
        disabled={durum === "isleniyor"}
        className="btn btn-lg btn-primary sticker sticker-press mt-6"
      >
        {durum === "isleniyor" ? "İşleniyor…" : m.dugme}
      </button>
      <p className="mt-4 min-h-5 text-sm font-semibold text-cherry" role="alert">
        {durum === "hata" ? "Bir şeyler ters gitti ya da bülten şu an kapalı. Biraz sonra tekrar dene." : ""}
      </p>
    </div>
  );
}
