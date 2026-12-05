"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { consentSinyalleri, soruGerekli, type Kategori, type Tercih } from "@/lib/cerez-tercihi";
import { tercihKaydet, tercihOku } from "@/lib/client/cerez";
import { ADSENSE_CLIENT } from "@/lib/reklam";

/**
 * KVKK uyumlu çerez onayı, iki kategori: "Analitik" (Google Analytics) ve "Reklam" (Google AdSense).
 * - Bir kategori ancak ortam değişkeni tanımlıysa vardır (NEXT_PUBLIC_GA_ID, NEXT_PUBLIC_ADSENSE_CLIENT).
 *   İkisi de yoksa pencere, footer maddesi ve script'lerin hiçbiri yoktur.
 * - Onaysız hiçbir Google script'i yüklenmez. Consent Mode v2 varsayılanı her sinyal için "denied".
 * - Reklam onayı yoksa AdSense hiç yüklenmez (kişiselleştirilmemiş reklam modu da yok).
 * - Reddetmek kabul etmek kadar kolay: iki düğme aynı görünümde, aynı yerde.
 * - Tercih tarayıcıda saklanır (src/lib/cerez-tercihi.ts); footer'daki "Çerez tercihleri" ile her zaman değişir.
 * - Vercel Analytics çerez kullanmaz ve bu onaydan bağımsız çalışır.
 */
const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const KATEGORILER: Kategori[] = [
  ...(GA_ID ? ["analitik" as const] : []),
  ...(ADSENSE_CLIENT ? ["reklam" as const] : []),
];
const CEREZ_TERCIHI_AC = "cerez-tercihi-ac";

const ACIKLAMA: Record<Kategori, { ad: string; metin: string }> = {
  analitik: {
    ad: "Analitik",
    metin: "Google Analytics ile hangi sayfaların ziyaret edildiğini anonim olarak ölçeriz.",
  },
  reklam: {
    ad: "Reklam",
    metin: "Google AdSense reklam gösterir; reklamlar ilgi alanlarına göre kişiselleştirilebilir.",
  },
};

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

let gaYuklendi = false;
let reklamYuklendi = false;

function scriptEkle(src: string, crossOrigin?: string) {
  const s = document.createElement("script");
  s.async = true;
  s.src = src;
  if (crossOrigin) s.crossOrigin = crossOrigin;
  document.head.appendChild(s);
}

/** gtag kuyruğunu kurar; Consent Mode varsayılanı her şey için "denied" */
function gtagHazirla() {
  if (window.gtag) return;
  window.dataLayer = window.dataLayer ?? [];
  window.gtag = function gtag() {
    // gtag.js "arguments" nesnesini bekler
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  window.gtag("consent", "default", consentSinyalleri(null));
}

/** Tercihi Consent Mode'a bildirir ve onay verilen kategorinin script'ini (bir kez) yükler */
function uygula(t: Tercih) {
  gtagHazirla();
  window.gtag!("consent", "update", consentSinyalleri(t));
  if (GA_ID && t.analitik && !gaYuklendi) {
    gaYuklendi = true;
    window.gtag!("js", new Date());
    window.gtag!("config", GA_ID, { anonymize_ip: true });
    scriptEkle(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`);
  }
  if (ADSENSE_CLIENT && t.reklam && !reklamYuklendi) {
    reklamYuklendi = true;
    scriptEkle(
      `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(ADSENSE_CLIENT)}`,
      "anonymous",
    );
  }
}

/** Kendi alan adımızdaki çerezleri (verilen öneklerle) siler */
function cerezSil(onekler: string[]) {
  const alan = window.location.hostname.replace(/^www\./, "");
  for (const c of document.cookie.split(";")) {
    const ad = c.split("=")[0].trim();
    if (!onekler.some((o) => ad.startsWith(o))) continue;
    for (const domain of ["", `; domain=.${alan}`, `; domain=${alan}`]) {
      document.cookie = `${ad}=; Max-Age=0; path=/${domain}`;
    }
  }
}

export function CerezOnayi() {
  const [goster, setGoster] = useState(false);
  const [yonet, setYonet] = useState(false);
  const [secim, setSecim] = useState<Tercih>({});

  useEffect(() => {
    if (KATEGORILER.length === 0) return;
    const t = tercihOku();
    if (t && (t.analitik || t.reklam)) uygula(t);
    // Tarayıcı depolaması ilk çizimden sonra okunabilir; sunucu çıktısıyla uyuşmazlık olmasın diye efektte
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (soruGerekli(t, KATEGORILER)) setGoster(true);
    const ac = () => {
      setYonet(false);
      setGoster(true);
    };
    window.addEventListener(CEREZ_TERCIHI_AC, ac);
    return () => window.removeEventListener(CEREZ_TERCIHI_AC, ac);
  }, []);

  if (KATEGORILER.length === 0 || !goster) return null;

  function kaydet(degisen: Tercih) {
    const yeni = { ...tercihOku(), ...degisen };
    tercihKaydet(yeni);
    uygula(yeni);
    // Onay geri çekilince: GA durur (consent "denied") ve _ga çerezleri silinir
    if (GA_ID && !yeni.analitik) cerezSil(["_ga"]);
    // Yüklenmiş AdSense script'i sayfadan sökülemez: çerezlerini silip sayfayı yeniliyoruz, script bir daha gelmez
    if (reklamYuklendi && !yeni.reklam) {
      cerezSil(["__gads", "__gpi", "__eoi"]);
      window.location.reload();
    }
    setGoster(false);
    setYonet(false);
  }

  const hepsi = (deger: boolean): Tercih => Object.fromEntries(KATEGORILER.map((k) => [k, deger]));

  function yonetiAc() {
    const t = tercihOku();
    // Önceden işaretli kutu yok: karar verilmemiş kategori kapalı başlar
    setSecim(Object.fromEntries(KATEGORILER.map((k) => [k, t?.[k] === true])));
    setYonet(true);
  }

  const metin =
    GA_ID && ADSENSE_CLIENT
      ? "Siteyi geliştirmek için Google Analytics ile anonim ziyaret istatistikleri toplamak, siteyi ücretsiz tutabilmek için de Google AdSense ile reklam göstermek istiyoruz. İkisini ayrı ayrı seçebilirsin. Reddetsen de site aynı şekilde çalışır."
      : ADSENSE_CLIENT
        ? "Siteyi ücretsiz tutabilmek için Google AdSense ile reklam göstermek istiyoruz. Reklam çerezleri yalnızca onay verirsen kullanılır. Reddetsen de site aynı şekilde çalışır."
        : "Siteyi geliştirmek için Google Analytics ile anonim ziyaret istatistikleri toplamak istiyoruz. Reklam çerezi kullanmıyoruz. Reddetsen de site aynı şekilde çalışır.";

  const dugme = "min-h-11 rounded-full border-2 border-plum px-5 font-display font-bold";

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cerez-baslik"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-2xl rounded-2xl border-2 border-plum bg-white p-4 shadow-[4px_5px_0_0_var(--color-plum)] sm:p-5"
      data-cerez-onayi
    >
      <p id="cerez-baslik" className="font-display text-lg font-bold">
        Çerez tercihin
      </p>
      <p className="mt-1 text-[15px] leading-relaxed text-plum-soft">
        {metin}{" "}
        <Link href="/gizlilik" className="font-semibold text-plum underline underline-offset-2">
          Ayrıntılar
        </Link>
      </p>
      {yonet && (
        <fieldset className="mt-3 space-y-2">
          <legend className="sr-only">Çerez kategorileri</legend>
          {KATEGORILER.map((k) => (
            <label key={k} className="flex cursor-pointer items-start gap-3 rounded-xl border border-line p-3">
              <input
                type="checkbox"
                role="switch"
                checked={secim[k] === true}
                onChange={(e) => setSecim((s) => ({ ...s, [k]: e.target.checked }))}
                className="mt-1 size-5 shrink-0 accent-plum"
              />
              <span className="text-[15px] leading-snug">
                <span className="block font-display font-bold">{ACIKLAMA[k].ad}</span>
                <span className="text-plum-soft">{ACIKLAMA[k].metin}</span>
              </span>
            </label>
          ))}
        </fieldset>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <button type="button" onClick={() => kaydet(hepsi(true))} className={`${dugme} bg-plum text-paper`}>
          Kabul et
        </button>
        <button type="button" onClick={() => kaydet(hepsi(false))} className={`${dugme} bg-plum text-paper`}>
          Reddet
        </button>
        {yonet ? (
          <button type="button" onClick={() => kaydet(secim)} className={`${dugme} bg-white text-plum`}>
            Seçimi kaydet
          </button>
        ) : (
          <button type="button" onClick={yonetiAc} className={`${dugme} bg-white text-plum`}>
            Tercihleri yönet
          </button>
        )}
      </div>
    </div>
  );
}

/** Footer listesinde tercih penceresini yeniden açan madde (GA ve AdSense kapalıysa hiç çizilmez) */
export function CerezTercihleriMaddesi({ className = "" }: { className?: string }) {
  if (KATEGORILER.length === 0) return null;
  return (
    <li>
      <button type="button" className={className} onClick={() => window.dispatchEvent(new Event(CEREZ_TERCIHI_AC))}>
        Çerez tercihleri
      </button>
    </li>
  );
}
