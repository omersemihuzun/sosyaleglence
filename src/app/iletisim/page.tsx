import type { Metadata } from "next";
import Link from "next/link";
import { breadcrumbJsonLd, toJsonLd } from "@/lib/jsonld";
import { site, socialLinks } from "@/lib/site";

export const metadata: Metadata = {
  title: "İletişim",
  description:
    "Sosyal Eğlence ile iletişime geç: test ve içerik önerileri, hata bildirimleri, içerik düzeltmeleri, iş birlikleri ve gizlilik talepleri için bize yaz.",
  alternates: { canonical: "/iletisim" },
};

const KONULAR = [
  {
    baslik: "Test ve içerik önerisi",
    metin: "Görmek istediğin bir test, oyun ya da rehber konusu varsa anlat. Fikirlerin yeni içeriklere ilham oluyor.",
  },
  {
    baslik: "Hata bildirimi",
    metin:
      "Bir sayfa açılmıyor, bir buton çalışmıyor ya da sonuç tuhaf mı çıktı? Sayfanın adresini, kullandığın cihazı ve tarayıcıyı yazarsan sorunu daha hızlı bulabiliriz.",
  },
  {
    baslik: "İçerik düzeltme",
    metin:
      "Bir yazıda yanlış bilgi, yazım hatası ya da hatalı bir görsel atfı gördüysen bize bildir. Düzeltmeleri nasıl ele aldığımızı editoryal ilkelerimizde anlattık.",
  },
  {
    baslik: "İş birliği",
    metin:
      "Marka iş birlikleri ve ortak içerik fikirleri için yazabilirsin. Sponsorlu içerikleri her zaman açıkça işaretleriz.",
  },
  {
    baslik: "Gizlilik ve veri talepleri",
    metin:
      "Kişisel verilerinle ilgili bir talebin ya da bir karşılaştırma bağlantısının erkenden silinmesi isteğin varsa bağlantıyı e-postana eklemen yeterli.",
  },
];

export default function ContactPage() {
  return (
    <section className="mx-auto max-w-2xl px-4 pt-10 sm:pt-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbJsonLd([{ name: "İletişim", path: "/iletisim" }])) }}
      />
      <h1 className="font-display text-5xl leading-[1] font-extrabold tracking-tight">Bize yaz</h1>
      <p className="mt-5 text-lg leading-relaxed text-plum-soft">
        Görmek istediğin bir test, bir hata ya da bir iş birliği fikri mi var? Bize e-postayla ulaşabilirsin.
      </p>
      <a
        href={`mailto:${site.email}`}
        className="sticker sticker-press mt-8 inline-block bg-white px-6 py-4 font-display text-xl font-bold break-all"
      >
        {site.email}
      </a>
      {socialLinks.length > 0 && (
        <ul className="mt-8 flex flex-wrap gap-2">
          {socialLinks.map(({ name, href }) => (
            <li key={name}>
              <a
                href={href}
                target="_blank"
                rel="noopener"
                className="inline-block rounded-full border-2 border-plum bg-white px-4 py-2 font-semibold hover:bg-blush"
              >
                {name}
              </a>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-10 space-y-8 text-[17px] leading-[1.7]">
        <section>
          <h2 className="font-display text-2xl font-bold">Ne için yazabilirsin?</h2>
          <ul className="mt-3 space-y-3">
            {KONULAR.map((k) => (
              <li key={k.baslik} className="rounded-xl border-2 border-line bg-white px-4 py-3">
                <p className="font-semibold">{k.baslik}</p>
                <p className="mt-1 text-plum-soft">{k.metin}</p>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold">Ne zaman yanıt alırım?</h2>
          <p className="mt-2">
            Siteyi tek kişi yürüttüğü için e-postalar elle okunur ve yanıtlanır. Genellikle birkaç iş günü içinde dönüş
            yapmaya çalışıyoruz; yoğun dönemlerde bu süre biraz uzayabilir. Hata bildirimleri ve içerik düzeltmeleri
            önceliklidir.
          </p>
        </section>

        <section>
          <h2 className="font-display text-2xl font-bold">Yazmadan önce</h2>
          <p className="mt-2">
            E-postana şifre, kimlik numarası gibi hassas bilgiler ekleme. Testlerimiz eğlence amaçlıdır ve kişisel
            psikolojik danışmanlık veremiyoruz; zor bir dönemden geçiyorsan bir uzmana başvurmanı öneririz. Sitenin
            nasıl çalıştığını merak ediyorsan{" "}
            <Link href="/hakkimizda" className="font-semibold text-cherry underline">
              Hakkımızda
            </Link>
            ,{" "}
            <Link href="/editoryal-ilkeler" className="font-semibold text-cherry underline">
              Editoryal ilkeler
            </Link>{" "}
            ve{" "}
            <Link href="/gizlilik" className="font-semibold text-cherry underline">
              Gizlilik
            </Link>{" "}
            sayfalarına göz atabilirsin.
          </p>
        </section>
      </div>
    </section>
  );
}
