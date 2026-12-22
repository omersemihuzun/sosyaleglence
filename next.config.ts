import type { NextConfig } from "next";

/** Eski WordPress sitesindeki adresler: arama motoru değeri kaybolmasın diye kalıcı yönlendirme. */
const legacy: [string, string][] = [
  ["/quizmaker", "/testler/kiskanclik-testi"],
  ["/hediye-önerileri", "/hediye"],
  ["/hediye-%C3%B6nerileri", "/hediye"],
  ["/hediye-u00f6nerileri", "/hediye"],
  ["/iletişim", "/iletisim"],
  ["/ileti%C5%9Fim", "/iletisim"],
  ["/iletiu015fim", "/iletisim"],
  ["/anasayfa", "/"],
];

const isDev = process.env.NODE_ENV === "development";

/**
 * Content-Security-Policy (nonce'suz). Sayfalar statik üretildiği için nonce kullanılamaz;
 * Next'in satır içi hydration script'leri ve JSON-LD için 'unsafe-inline' gerekli.
 * Dış kaynak yok: fontlar next/font ile kendi alan adımızdan, emoji görselleri sunucuda
 * (ImageResponse) üretiliyor. Mağaza linkleri yalnızca normal bağlantı, CSP'yi etkilemez.
 * İstisnalar Google Analytics ve Google AdSense (aşağıda). Değişkenleri tanımlı değilse CSP bunlar hiç yokmuş gibi
 * birebir aynıdır (src/lib/gelir-ve-sosyal.test.ts). Google Analytics: sadece NEXT_PUBLIC_GA_ID tanımlıysa izin verilir ve script ancak
 * ziyaretçi çerez onayı verince yüklenir (src/components/layout/cerez-onayi.tsx).
 */
const ga = process.env.NEXT_PUBLIC_GA_ID
  ? {
      script: " https://www.googletagmanager.com",
      connect: " https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com",
      img: " https://*.google-analytics.com https://www.googletagmanager.com",
    }
  : { script: "", connect: "", img: "" };

/**
 * Google AdSense: sadece NEXT_PUBLIC_ADSENSE_CLIENT geçerli bir "ca-pub-..." ise izin verilir; script yalnızca
 * ziyaretçi reklam çerezlerine onay verince yüklenir. Reklamlar iframe içinde geldiği için frame-src de gerekir
 * (yoksa default-src 'self' geçerlidir ve frame-src yönergesi hiç yazılmaz). adservice.google.com.tr Türkiye'deki
 * ziyaretçiler için ülke alan adı; *.adtrafficquality.google Google'ın geçersiz trafik denetimi.
 * Google AdSense için resmi olarak yalnızca nonce'lu "strict CSP" destekler, alan adı listesi yayımlamaz
 * (https://support.google.com/adsense/answer/16283098). Bu liste canlıda çalışan listedir; yalnızca ekleme yapılır:
 * fundingchoicesmessages.google.com (Google'ın gizlilik/izin mesajı), td.doubleclick.net ve *.g.doubleclick.net
 * reklam çerçeveleri, csi.gstatic.com ölçüm istekleri. Fenced frame'ler (fenced-frame-src yazılmadığında) frame-src'ye düşer.
 */
const adsense = /^ca-pub-\d{10,20}$/.test(process.env.NEXT_PUBLIC_ADSENSE_CLIENT?.trim() ?? "")
  ? {
      script:
        " https://pagead2.googlesyndication.com https://*.googlesyndication.com https://adservice.google.com https://adservice.google.com.tr https://www.googletagservices.com https://partner.googleadservices.com https://*.adtrafficquality.google https://fundingchoicesmessages.google.com",
      connect:
        " https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.g.doubleclick.net https://adservice.google.com https://adservice.google.com.tr https://www.google.com https://*.adtrafficquality.google https://fundingchoicesmessages.google.com https://csi.gstatic.com",
      img: " https://*.googlesyndication.com https://*.g.doubleclick.net https://www.google.com https://www.google.com.tr https://*.gstatic.com https://*.adtrafficquality.google",
      frame:
        "frame-src https://googleads.g.doubleclick.net https://*.g.doubleclick.net https://td.doubleclick.net https://*.googlesyndication.com https://www.google.com https://*.adtrafficquality.google https://fundingchoicesmessages.google.com",
    }
  : { script: "", connect: "", img: "", frame: "" };

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${ga.script}${adsense.script}${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' blob: data:${ga.img}${adsense.img}`,
  "font-src 'self'",
  `connect-src 'self'${ga.connect}${adsense.connect}${isDev ? " ws: wss:" : ""}`,
  ...(adsense.frame ? [adsense.frame] : []),
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  // interest-cohort (FLoC) tarayıcılardan kaldırıldı, konsolda "Unrecognized feature" uyarısı üretiyordu.
  // browsing-topics / reklam API'leri bilinçli olarak kapatılmaz: AdSense kullanır.
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  // Başka sitelerin açtığı pencereler bu sekmeye erişemesin; paylaşım ve reklam pencereleri (popup) çalışmaya devam eder
  { key: "Cross-Origin-Opener-Policy", value: "same-origin-allow-popups" },
  // preload/includeSubDomains bilinçli olarak yok: alan adının alt alanları netleşmeden kalıcı taahhüt verilmez
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=31536000" }]),
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  poweredByHeader: false,
  // Story kartı ve önizleme görselleri şampiyon fotoğrafını çalışma anında diskten okuyor;
  // yol dinamik olduğu için otomatik izlenmiyor, fonksiyon paketine elle ekliyoruz.
  outputFileTracingIncludes: {
    "/api/eleme-kart/**": ["./public/eleme/**/*"],
    "/eleme/**": ["./public/eleme/**/*"],
    // Paylaşım görselleri (Satori) fontları çalışma anında diskten okur
    "/**": ["./src/lib/og/fonts/*.woff"],
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    // Kanonik alan adı sosyaleglence.com olduğunda geçici vercel.app adresi oraya kalıcı yönlenir
    // (kopya içerik olmasın). Değişken hâlâ vercel.app'i gösteriyorsa yönlendirme kapalıdır.
    const canonical = process.env.NEXT_PUBLIC_SITE_URL ?? "https://sosyaleglence.com";
    const hostRedirect = canonical.includes("vercel.app")
      ? []
      : [
          {
            source: "/:path*",
            has: [{ type: "host" as const, value: "sosyaleglence.vercel.app" }],
            destination: `${canonical.replace(/\/$/, "")}/:path*`,
            permanent: true,
          },
        ];
    return [
      ...hostRedirect,
      ...legacy.flatMap(([from, to]) => [
        { source: from, destination: to, permanent: true },
        { source: `${from}/`, destination: to, permanent: true },
      ]),
    ];
  },
};

export default nextConfig;
