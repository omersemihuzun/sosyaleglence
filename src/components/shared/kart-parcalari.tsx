import Link from "next/link";
import type { ReactNode } from "react";
import { tarihParcalari } from "@/lib/yenilik";

/**
 * Liste kartlarının ortak dili: görsel alanın sol üst köşesindeki koyu etiket, köşeye yapıştırılmış "Yeni"
 * çıkartması ve ayrık tarih bloğu. Test, rehber ve eleme kartları aynı parçaları kullanır.
 */

/** Görsel alanın sol üst köşesindeki kategori / okuma süresi etiketi (mürdüm zemin, kâğıt yazı: 14:1). */
export function KartEtiketi({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-md bg-plum px-2 py-1 font-display text-[11px] leading-none font-extrabold tracking-[0.06em] text-paper uppercase shadow-[2px_2px_0_0_var(--color-paper)]">
      {children}
    </span>
  );
}

/** "Yeni" çıkartması: tereyağı zemin, mürdüm yazı ve kenar; hafif eğik, köşeye yapıştırılmış gibi. */
export function YeniRozeti() {
  return (
    <span className="inline-block rotate-[5deg] rounded-md border-2 border-plum bg-butter px-2 py-0.5 font-display text-xs leading-tight font-extrabold tracking-[0.06em] text-plum uppercase shadow-[2px_2px_0_0_var(--color-plum)]">
      Yeni
    </span>
  );
}

/** Ayrık tarih bloğu: büyük gün, altında ay ve yıl. `etiket` ekran okuyucuya ne tarihi olduğunu söyler. */
export function TarihBlogu({ iso, etiket }: { iso: string; etiket: string }) {
  const p = tarihParcalari(iso);
  if (!p) return null;
  return (
    <time
      dateTime={iso}
      className="flex shrink-0 items-center gap-2 rounded-xl border-2 border-plum bg-paper py-1 pr-2.5 pl-2 leading-none"
    >
      <span className="sr-only">
        {etiket}: {p.gun} {p.ayUzun} {p.yil}
      </span>
      <span aria-hidden className="font-display text-2xl font-extrabold tabular-nums">
        {p.gun}
      </span>
      <span aria-hidden className="flex flex-col text-[11px] font-bold text-plum-soft">
        <span>{p.ay}</span>
        <span className="tabular-nums">{p.yil}</span>
      </span>
    </time>
  );
}

/** Bölüm başlığı deseni: solda büyük başlık + kısa açıklama, sağda tek bir düğme. */
export function BolumBasligi({
  id,
  baslik,
  aciklama,
  dugme,
}: {
  id: string;
  baslik: string;
  aciklama?: ReactNode;
  dugme?: { href: string; label: string };
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
      <div className="max-w-2xl">
        <h2 id={id} className="font-display text-3xl leading-tight font-bold text-balance sm:text-4xl">
          {baslik}
        </h2>
        {aciklama && <p className="mt-2 text-plum-soft">{aciklama}</p>}
      </div>
      {dugme && (
        <Link
          href={dugme.href}
          className="inline-flex min-h-11 shrink-0 items-center rounded-full border-2 border-plum bg-white px-4 font-display font-bold transition-colors hover:bg-blush"
        >
          {dugme.label}
        </Link>
      )}
    </div>
  );
}
