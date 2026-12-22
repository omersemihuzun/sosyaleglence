import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Bricolage_Grotesque, Instrument_Sans } from "next/font/google";
import { SiteHeader } from "@/components/layout/site-header";
import { CerezOnayi } from "@/components/layout/cerez-onayi";
import { SiteFooter } from "@/components/layout/site-footer";
import { organizationJsonLd, toJsonLd, websiteJsonLd } from "@/lib/jsonld";
import { ADSENSE_CLIENT } from "@/lib/reklam";
import { site } from "@/lib/site";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

const instrument = Instrument_Sans({
  variable: "--font-instrument",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Sosyal Eğlence | İlişki Testleri ve Hediye Önerileri",
    template: "%s | Sosyal Eğlence",
  },
  description: site.description,
  openGraph: {
    siteName: site.name,
    locale: "tr_TR",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
  // AdSense site doğrulaması: reklam betiği çerez onayından sonra yüklendiği için tarayıcı botu onu
  // göremez; bu meta etiketi çerez kullanmaz ve sahipliği onaydan bağımsız kanıtlar.
  ...(ADSENSE_CLIENT && { other: { "google-adsense-account": ADSENSE_CLIENT } }),
};

export const viewport: Viewport = {
  themeColor: "#fff7f3",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr" className={`${bricolage.variable} ${instrument.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <a href="#icerik" className="skip-link">
          İçeriğe geç
        </a>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toJsonLd([organizationJsonLd(), websiteJsonLd()]) }}
        />
        <SiteHeader />
        <main id="icerik" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <SiteFooter />
        <CerezOnayi />
        {/* Script'ler /_vercel/* altından gelir; sadece Vercel ortamında vardır (yerelde/CI'da 404 olur) */}
        {process.env.VERCEL && <Analytics />}
        {process.env.VERCEL && <SpeedInsights />}
      </body>
    </html>
  );
}
