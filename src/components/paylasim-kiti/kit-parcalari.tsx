"use client";

import { useId, useState } from "react";
import { tamMetin, type SosyalMetin } from "@/lib/sosyal-metin";

/** Üretilen görselin önizlemesi ve "İndir" bağlantısı (aynı origin, download özniteliği dosya adını verir). */
export function GorselKarti({
  yol,
  dosya,
  etiket,
  genislik,
  yukseklik,
}: {
  yol: string;
  dosya: string;
  etiket: string;
  genislik: number;
  yukseklik: number;
}) {
  return (
    <figure className="flex flex-col gap-2">
      {/* Görsel zaten sunucuda üretilmiş PNG; next/image yeniden kodlayıp maliyeti ikiye katlardı */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={yol}
        alt={etiket}
        width={genislik}
        height={yukseklik}
        loading="lazy"
        decoding="async"
        className="sticker h-auto w-full rounded-xl bg-white"
      />
      <figcaption className="flex items-center justify-between gap-2 text-sm">
        <span className="min-w-0 truncate text-plum-soft">{etiket}</span>
        <a
          href={yol}
          download={dosya}
          className="sticker sticker-press shrink-0 rounded-lg bg-butter px-3 py-1.5 font-display font-bold"
        >
          İndir
        </a>
      </figcaption>
    </figure>
  );
}

/** Otomatik açıklama metni (+ hashtag'ler), elle düzeltilebilir; "Kopyala" kutudaki güncel metni panoya alır. */
export function AciklamaKutusu({ metin, baslik = "Açıklama metni" }: { metin: SosyalMetin; baslik?: string }) {
  const hazir = tamMetin(metin);
  const id = useId();
  // Kaynak metin değişince (başka gün/test) kullanıcı düzeltmesi sıfırlanır
  const [duzenleme, setDuzenleme] = useState<{ kaynak: string; deger: string } | null>(null);
  const [durum, setDurum] = useState<string | null>(null);
  const deger = duzenleme?.kaynak === hazir ? duzenleme.deger : hazir;

  async function kopyala() {
    try {
      await navigator.clipboard.writeText(deger);
      setDurum("Kopyalandı.");
    } catch {
      setDurum("Kopyalanamadı: metni seçip elle kopyala.");
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3">
        <label htmlFor={id} className="font-display font-bold">
          {baslik}
        </label>
        <button
          type="button"
          onClick={kopyala}
          className="sticker sticker-press rounded-lg bg-white px-3 py-1.5 font-display text-sm font-bold"
        >
          Kopyala
        </button>
      </div>
      <textarea
        id={id}
        value={deger}
        onChange={(e) => setDuzenleme({ kaynak: hazir, deger: e.target.value })}
        rows={9}
        className="w-full rounded-xl border-2 border-plum bg-white p-3 text-[15px] leading-relaxed"
      />
      <p className="min-h-5 text-sm text-plum-soft" role="status">
        {durum}
      </p>
    </div>
  );
}
