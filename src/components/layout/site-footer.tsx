import Link from "next/link";
import type { ReactNode } from "react";
import { burclar } from "@/content/burclar";
import { guides } from "@/content/gifts/guides";
import { tests } from "@/content/tests";
import { BultenFormu } from "@/components/bulten/bulten-formu";
import { BULTEN_ACIK } from "@/lib/bulten";
import { site, socialLinks } from "@/lib/site";
import { CerezTercihleriMaddesi } from "./cerez-onayi";
import { SosyalIkon } from "./sosyal-ikon";

/** Ana bölümler */
const KESFET = [
  { href: "/testler", label: "Tüm testler" },
  { href: "/konu", label: "Konular" },
  { href: "/gunun-sorusu", label: "Günün sorusu" },
  { href: "/eleme", label: "Eleme oyunları" },
  { href: "/cift-oyunlari", label: "Çift oyunları" },
  { href: "/sevgililer-gunu", label: "Sevgililer Günü" },
  { href: "/bunu-mu-o-mu", label: "Bunu mu o mu?" },
  { href: "/burclar", label: "Burç uyumu" },
  { href: "/ask-testi", label: "İsimle aşk testi" },
  { href: "/sonuclarim", label: "Sonuçlarım" },
  { href: "/rehber", label: "Rehberler" },
  { href: "/hediye", label: "Hediye bulucu" },
  { href: "/oneri", label: "Fikir öner" },
] as const;

/** En alttaki tek satır: kurumsal ve yasal sayfalar */
const ALT = [
  { href: "/hakkimizda", label: "Hakkımızda" },
  { href: "/editoryal-ilkeler", label: "Editoryal ilkeler" },
  { href: "/iletisim", label: "İletişim" },
  { href: "/reklam", label: "Reklam ver" },
  { href: "/gizlilik", label: "Gizlilik" },
  { href: "/gorsel-kaynaklari", label: "Görsel kaynakları" },
] as const;

/**
 * Çip bağlantı: dokunmatikte 44px, fareyle gezinilen ekranda daha sıkı. Plum zeminde açık yazı (AA'nın çok üstünde).
 */
const cip =
  "inline-flex min-h-11 items-center rounded-full border border-paper/30 px-3 py-1 text-[13px] leading-snug text-paper/90 hover:border-butter hover:text-butter pointer-fine:min-h-8";
const metinLink = "inline-flex min-h-11 items-center hover:text-butter pointer-fine:min-h-8";
const baslik = "font-display text-lg font-bold text-paper";

/** Başlıklar bilerek <h2> değil: sayfa içi başlık yapısını ve sayfadaki "Burç uyumları" gibi başlıkları gölgelemesin */
function CipGrubu({ ad, children }: { ad: string; children: ReactNode }) {
  return (
    <div>
      <p className={baslik}>{ad}</p>
      <ul aria-label={ad} className="mt-3 flex flex-wrap gap-1.5">
        {children}
      </ul>
    </div>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-24 bg-plum text-paper">
      <nav aria-label="Site haritası" className="mx-auto max-w-6xl px-4 pt-12 sm:px-6">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <div className="max-w-sm">
            <p className="font-display text-2xl font-extrabold">
              sosyal<span className="text-blush-deep">eğlence</span>
            </p>
            <p className="mt-3 text-sm leading-relaxed text-paper/75">
              Testlerimiz eğlence ve kendini tanıma amaçlıdır; psikolojik tanı yerine geçmez. Hediye bağlantılarından
              yapılan alışverişlerden komisyon alabiliriz.
            </p>
            <p className={`${baslik} mt-6`}>{socialLinks.length > 0 ? "Takip et" : "Bize ulaş"}</p>
            <ul className="mt-2 text-sm text-paper/85">
              {socialLinks.map((s) => (
                <li key={s.name}>
                  <a className={`${metinLink} gap-2`} href={s.href} rel="me noopener" target="_blank">
                    <SosyalIkon name={s.name} />
                    {s.name}
                  </a>
                </li>
              ))}
              <li>
                <a className={`${metinLink} break-all`} href={`mailto:${site.email}`}>
                  {site.email}
                </a>
              </li>
            </ul>
            {BULTEN_ACIK && (
              <div className="mt-6">
                <p className={baslik}>Haftalık bülten</p>
                <p className="mt-1 mb-3 text-sm text-paper/75">Yeni test ve haftanın soruları, haftada bir e-posta.</p>
                <BultenFormu koyu />
              </div>
            )}
          </div>

          <CipGrubu ad="Testler">
            {tests.map((t) => (
              <li key={t.slug}>
                <Link className={cip} href={`/testler/${t.slug}`}>
                  {t.title}
                </Link>
              </li>
            ))}
          </CipGrubu>
        </div>

        <div className="mt-10 grid gap-10 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_minmax(0,1fr)]">
          <CipGrubu ad="Burç uyumları">
            {burclar.map((b) => (
              <li key={b.slug}>
                <Link className={`${cip} gap-1`} href={`/burclar/${b.slug}`}>
                  <span aria-hidden>{b.emoji}</span>
                  {b.ad}
                </Link>
              </li>
            ))}
          </CipGrubu>

          <CipGrubu ad="Hediye rehberleri">
            {guides.map((g) => (
              <li key={g.slug}>
                <Link className={cip} href={`/hediye/${g.slug}`}>
                  {g.title}
                </Link>
              </li>
            ))}
          </CipGrubu>

          <div className="sm:col-span-2 lg:col-span-1">
            <p className={baslik}>Keşfet</p>
            <ul className="mt-2 grid grid-cols-2 gap-x-4 text-sm text-paper/85">
              {KESFET.map((k) => (
                <li key={k.href}>
                  <Link className={metinLink} href={k.href}>
                    {k.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </nav>

      <div className="mt-12 border-t border-paper/15">
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-5 text-xs text-paper/75 sm:px-6 md:flex-row md:items-center md:justify-between">
          <ul aria-label="Kurumsal" className="flex flex-wrap gap-x-4">
            {ALT.map((a) => (
              <li key={a.href}>
                <Link className={metinLink} href={a.href}>
                  {a.label}
                </Link>
              </li>
            ))}
            <CerezTercihleriMaddesi className={`${metinLink} text-left`} />
          </ul>
          <p>© Sosyal Eğlence. Tüm hakları saklıdır.</p>
        </div>
      </div>
    </footer>
  );
}
