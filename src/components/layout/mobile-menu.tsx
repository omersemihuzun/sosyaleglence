"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { isActive, navItems } from "@/lib/nav";

/** Statik kabuktaki yer tutucu: aynı görünüm, menü sayfa yüklenince çalışır hâle gelir. */
export function MobileMenuFallback() {
  return (
    <div className="lg:hidden">
      <button type="button" aria-expanded={false} className={MENU_BUTTON}>
        <MenuIcon />
        Menü
      </button>
    </div>
  );
}

/** Aç/kapat düğmeleri: en az 44px yükseklik, ikon + yazı (erişilebilir ad yalnızca yazıdır) */
const MENU_BUTTON =
  "inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-plum bg-white px-4 font-display text-[15px] font-bold hover:bg-blush";

function MenuIcon() {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path strokeLinecap="round" d="M4 7h16M4 12h16M4 17h10" />
    </svg>
  );
}

const FOCUSABLE = 'a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])';

/**
 * Mobil menü (lg altı). Tam ekran çekmece: odak içeride döner, Esc kapatır,
 * açıkken sayfa kaymaz. Hangi adreste açıldığını tutar: adres değişince kendiliğinden kapanır.
 */
export function MobileMenu() {
  const pathname = usePathname();
  const [openedAt, setOpenedAt] = useState<string | null>(null);
  const open = openedAt === pathname;
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panel?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpenedAt(null);
        buttonRef.current?.focus();
        return;
      }
      if (e.key !== "Tab" || !panel) return;
      const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobil-menu"
        onClick={() => setOpenedAt(open ? null : pathname)}
        className={MENU_BUTTON}
      >
        <MenuIcon />
        Menü
      </button>
      <div
        id="mobil-menu"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menü"
        hidden={!open}
        className="fixed inset-0 z-50 overflow-y-auto bg-paper"
      >
        {/* Uzun listede kaydırınca da kapatma düğmesi elin altında kalsın */}
        <div className="sticky top-0 z-10 bg-paper">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
            <span className="font-display text-lg font-extrabold">
              sosyal<span className="text-cherry">eğlence</span>
            </span>
            <button
              type="button"
              onClick={() => {
                setOpenedAt(null);
                buttonRef.current?.focus();
              }}
              className={MENU_BUTTON}
            >
              <svg
                aria-hidden
                viewBox="0 0 24 24"
                className="size-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path strokeLinecap="round" d="M6 6l12 12M18 6 6 18" />
              </svg>
              Kapat
            </button>
          </div>
          <div aria-hidden className="baski-seridi border-t-2 border-plum" />
        </div>
        <nav aria-label="Mobil menü" className="mx-auto max-w-6xl px-4 pt-4 pb-10 sm:px-6">
          <ul className="grid gap-3 sm:grid-cols-2">
            {navItems.map((item, i) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href} style={{ rotate: `${i % 2 ? 0.6 : -0.6}deg` }}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpenedAt(null)}
                    className={`sticker sticker-press flex items-center gap-4 p-4 ${active ? "bg-butter" : "bg-white"}`}
                  >
                    <span aria-hidden className="text-3xl">
                      {item.emoji}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-xl font-bold">{item.label}</span>
                      <span className="block text-sm text-plum-soft">{item.blurb}</span>
                    </span>
                    {/* Aktif bölüm yalnızca renkle değil yazıyla da belli olsun */}
                    {active && (
                      <span className="shrink-0 rounded-full bg-plum px-2.5 py-1 text-xs font-bold text-paper">
                        Buradasın
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
          <Link
            href="/gunun-sorusu"
            onClick={() => setOpenedAt(null)}
            aria-current={isActive(pathname, "/gunun-sorusu") ? "page" : undefined}
            className="sticker sticker-press mt-6 flex items-center justify-center gap-2 bg-butter px-4 py-3.5 font-display text-lg font-bold"
          >
            <span aria-hidden>📅</span>
            Günün sorusu
          </Link>
          <Link
            href="/ara"
            onClick={() => setOpenedAt(null)}
            className="sticker sticker-press mt-3 flex items-center justify-center gap-2 bg-plum px-4 py-3.5 font-display text-lg font-bold text-paper"
          >
            Sitede ara
          </Link>
          <Link
            href="/sonuclarim"
            onClick={() => setOpenedAt(null)}
            aria-current={isActive(pathname, "/sonuclarim") ? "page" : undefined}
            className="sticker sticker-press mt-3 flex items-center justify-center gap-2 bg-white px-4 py-3.5 font-display text-lg font-bold"
          >
            Sonuçlarım
          </Link>
        </nav>
      </div>
    </div>
  );
}
