import type { Metadata } from "next";
import { Suspense } from "react";
import { BultenIslemi } from "@/components/bulten/bulten-islemi";

/** Kişiye özel bağlantı sayfası: dizine girmez, adresteki belirteç başka sitelere Referer ile gitmez. */
export const metadata: Metadata = {
  title: "Bülten Aboneliğini Onayla",
  description: "Sosyal Eğlence haftalık bülten aboneliğini onaylama sayfası.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default function BultenOnayPage() {
  return (
    <section className="mx-auto max-w-2xl px-4 pt-10 sm:pt-14">
      <h1 className="font-display text-[clamp(2.25rem,7vw,3.25rem)] leading-[1] font-extrabold tracking-tight">
        Bülten aboneliği
      </h1>
      <div className="mt-8">
        {/* Belirteç adresten okunur: statik kabukta yer tutucu, değer tarayıcıda gelir */}
        <Suspense fallback={<div className="sticker h-48 bg-white" />}>
          <BultenIslemi tur="onay" />
        </Suspense>
      </div>
    </section>
  );
}
