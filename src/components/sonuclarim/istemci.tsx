"use client";

import dynamic from "next/dynamic";

/** Kayıtlar tarayıcının localStorage'ında: liste sadece tarayıcıda çizilir, sayfa kabuğu statik kalır. */
export const SonuclarimIstemci = dynamic(() => import("./sonuclarim").then((m) => m.Sonuclarim), {
  ssr: false,
  loading: () => <div className="sticker h-64 bg-white" aria-busy="true" />,
});
