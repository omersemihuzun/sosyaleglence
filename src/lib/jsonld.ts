import { absoluteUrl, site, socialLinks } from "./site";

/**
 * Yapılandırılmış veri (schema.org) yardımcıları.
 * Sayfalar bunları `<script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLd(x) }} />`
 * ile basar. `toJsonLd` "<" karakterini kaçırır: içerikte "</script>" geçse bile etiket kapanmaz.
 */

type Crumb = { name: string; path: string };

/** Siteyi kuran ve geliştiren kişi (Hakkımızda sayfası ve Organization verisi ortak kullanır) */
export const founder = {
  name: "Ömer Semih Uzun",
  role: "Bilgisayar mühendisliği öğrencisi",
};

/** Projenin başladığı gün (deponun ilk kaydı) */
const FOUNDING_DATE = "2026-11-07";

export function toJsonLd(data: object | object[]): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": absoluteUrl("/#organization"),
    name: site.name,
    url: absoluteUrl("/"),
    email: site.email,
    // 180x180 kare marka ikonu (src/app/apple-icon.tsx); Google en az 112px istiyor
    logo: absoluteUrl("/apple-icon"),
    foundingDate: FOUNDING_DATE,
    founder: { "@type": "Person", name: founder.name },
    // Sosyal hesaplar tanımlı değilse alan hiç yazılmaz
    ...(socialLinks.length > 0 ? { sameAs: socialLinks.map((s) => s.href) } : {}),
  };
}

/** Hakkımızda gibi kurumsal sayfalar için AboutPage; yayıncı Organization düğümüne bağlanır. */
export function aboutPageJsonLd({ name, description, path }: { name: string; description: string; path: string }) {
  return {
    "@context": "https://schema.org",
    "@type": "AboutPage",
    "@id": absoluteUrl(path),
    url: absoluteUrl(path),
    name,
    description,
    inLanguage: "tr-TR",
    isPartOf: { "@id": absoluteUrl("/#website") },
    about: { "@id": absoluteUrl("/#organization") },
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": absoluteUrl("/#website"),
    name: site.name,
    url: absoluteUrl("/"),
    inLanguage: "tr-TR",
    description: site.description,
    publisher: { "@id": absoluteUrl("/#organization") },
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${absoluteUrl("/ara")}?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
  };
}

// ——— Başlık yardımcıları
// Arama sonuçları ~60 karakterden sonrasını keser. Adaylardan sığan ilkini seçeriz.
// Emoji başlığa konmaz (Google çoğu zaman siler); OG başlığında kalabilir.

const TITLE_MAX = 60;
const SITE_SUFFIX = ` | ${site.name}`;

const segmenter = new Intl.Segmenter("tr", { granularity: "grapheme" });
/** Görünen karakter sayısı (emoji ve birleşik harfler tek sayılır). @public scripts/seo-kontrol.ts kullanır */
export const textLength = (s: string) => [...segmenter.segment(s)].length;

function fitTitle(...candidates: string[]): string {
  return candidates.find((c) => textLength(c) <= TITLE_MAX) ?? candidates[candidates.length - 1];
}

/** Test sonuç sayfası <title> metni (site adı dahil, mutlak). */
export function testResultTitle(resultName: string, testTitle: string) {
  return fitTitle(
    `${resultName} | ${testTitle}${SITE_SUFFIX}`,
    `${resultName} | ${testTitle}`,
    `${resultName}${SITE_SUFFIX}`,
  );
}

/** Eleme oyunu sonuç sayfası <title> metni (site adı dahil, mutlak). */
export function bracketResultTitle(itemName: string, bracketTitle: string) {
  return fitTitle(
    `${itemName} | ${bracketTitle}${SITE_SUFFIX}`,
    `${itemName} | ${bracketTitle}`,
    `${itemName}${SITE_SUFFIX}`,
  );
}

export function testResultDescription(tagline: string, testTitle: string) {
  return `${tagline} ${testTitle} testini çöz, sen hangisisin öğren.`;
}

export function bracketResultDescription(itemName: string, championLabel: string, bracketTitle: string) {
  return `${championLabel}: ${itemName}. ${bracketTitle} oyununu oyna, senin şampiyonunu bul.`;
}

/** Ana sayfa her zaman ilk halka olarak eklenir. */
export function breadcrumbJsonLd(crumbs: Crumb[]) {
  const all: Crumb[] = [{ name: "Ana sayfa", path: "/" }, ...crumbs];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: absoluteUrl(c.path),
    })),
  };
}

/** Sık sorulan sorular bölümü için FAQPage. */
export function faqPageJsonLd(faq: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
}

/** Derleme (hub) sayfası: sayfadaki bağlantılar sıralı bir ItemList olarak CollectionPage'in ana öğesi olur. */
export function collectionPageJsonLd({
  name,
  description,
  path,
  items,
}: {
  name: string;
  description: string;
  path: string;
  items: Crumb[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": absoluteUrl(path),
    url: absoluteUrl(path),
    name,
    description,
    inLanguage: "tr-TR",
    isPartOf: { "@id": absoluteUrl("/#website") },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.map((it, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: it.name,
        url: absoluteUrl(it.path),
      })),
    },
  };
}

/** Hediye rehberi <title> metni: sığmazsa önce site adı eki, sonra alt başlık düşer. */
export function guideTitle(metaTitle: string, title: string) {
  return fitTitle(`${metaTitle}${SITE_SUFFIX}`, metaTitle, `${title}${SITE_SUFFIX}`);
}

/** Genel sayfa <title> metni: site adı eki sığmıyorsa düşer. */
export function pageTitle(title: string) {
  return fitTitle(`${title}${SITE_SUFFIX}`, title);
}
