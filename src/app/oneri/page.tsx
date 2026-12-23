import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { OneriFormu } from "@/components/oneri/oneri-formu";
import { SiradakiOylama } from "@/components/oneri/siradaki-oylama";
import { TesekkurDuvari } from "@/components/oneri/tesekkur-duvari";
import { siradakiAdaylar } from "@/content/siradaki-testler";
import { breadcrumbJsonLd, toJsonLd } from "@/lib/jsonld";

export const metadata: Metadata = {
  title: "Fikir Öner ve Sıradaki Testi Seç",
  description:
    "Görmek istediğin testi, Bunu mu O mu sorusunu ya da eleme oyununu öner; sıradaki testin hangisi olacağına sen de oy ver.",
  alternates: { canonical: "/oneri" },
};

export default function OneriPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 pt-10 sm:pt-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd([{ name: "Fikir öner", path: "/oneri" }])) }}
      />
      <h1 className="font-display text-[clamp(2.5rem,8vw,3.75rem)] leading-[1] font-extrabold tracking-tight text-balance">
        Sıradaki içeriği birlikte seçelim
      </h1>
      <p className="mt-5 text-lg leading-relaxed text-plum-soft">
        Aklında bir test, bir &quot;Bunu mu O mu?&quot; sorusu ya da bir eleme oyunu mu var? Yaz, gönder. Aşağıda da
        hazırlamayı düşündüğümüz testlerden hangisinin önce gelmesini istediğini oyla.
      </p>

      <section className="mt-10" aria-labelledby="siradaki-baslik">
        <h2 id="siradaki-baslik" className="font-display text-3xl font-bold">
          Sıradaki test hangisi olsun?
        </h2>
        <p className="mt-2 text-plum-soft">
          En çok oyu alan fikirleri önce hazırlıyoruz. Sonuçlar herkese açık ve anlık güncellenir.
        </p>
        <div className="mt-5">
          <SiradakiOylama adaylar={siradakiAdaylar} />
        </div>
      </section>

      <section className="mt-12" aria-labelledby="oneri-baslik">
        <h2 id="oneri-baslik" className="font-display text-3xl font-bold">
          Fikrini yaz
        </h2>
        <p className="mt-2 mb-5 text-plum-soft">
          E-posta ya da üyelik gerekmez. Öneriler yayımlanmadan önce elle okunur; uygun bulduklarımızı düzenleyip siteye
          ekleriz. Neyi, ne kadar süre sakladığımızı{" "}
          <Link href="/gizlilik" className="font-semibold text-cherry underline">
            gizlilik sayfasında
          </Link>{" "}
          anlattık. Sitede yanlış bilgi, yazım hatası ya da kırık bağlantı gördüysen &quot;Düzeltme&quot; seçeneğini
          işaretle.
        </p>
        {/* Form adresteki ?tur=&sayfa= değerlerini okur: statik kabukta yer tutucu, değerler tarayıcıda gelir */}
        <Suspense fallback={<div className="sticker h-[44rem] bg-white" />}>
          <OneriFormu />
        </Suspense>
      </section>

      <div className="mt-12">
        <TesekkurDuvari />
      </div>
    </section>
  );
}
