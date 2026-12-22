import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

/**
 * Reklam, affiliate ve sosyal hesap değişkenleri. En önemli güvence: hiçbiri tanımlı değilken
 * CSP, /ads.txt, JSON-LD ve reklam alanları bu özellikler hiç yokmuş gibi davranır.
 */

const DEGISKENLER = [
  "NEXT_PUBLIC_GA_ID",
  "NEXT_PUBLIC_ADSENSE_CLIENT",
  "NEXT_PUBLIC_ADSENSE_SLOT",
  "NEXT_PUBLIC_ADSENSE_SLOT_MAKALE",
  "NEXT_PUBLIC_ADSENSE_SLOT_HEDIYE",
  "NEXT_PUBLIC_ADSENSE_SLOT_TEST",
  "NEXT_PUBLIC_INSTAGRAM_URL",
  "NEXT_PUBLIC_TIKTOK_URL",
  "NEXT_PUBLIC_X_URL",
];

beforeEach(() => {
  for (const d of DEGISKENLER) vi.stubEnv(d, undefined);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

async function cspAl() {
  const { default: config } = await import("../../next.config");
  const kurallar = await config.headers!();
  const csp = kurallar[0].headers.find((h) => h.key === "Content-Security-Policy")!.value;
  return { kurallar, csp };
}

/** Bu özelliklerden önceki (GA'sız) production CSP'si; değişkenler yokken birebir aynı kalmalı */
const ESKI_CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' blob: data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests";

describe("değişkenler tanımlı değilken hiçbir şey değişmez", () => {
  it("CSP birebir aynı, frame-src yok", async () => {
    const { csp } = await cspAl();
    expect(csp).toBe(ESKI_CSP);
  });

  it("/ads.txt 404 döner", async () => {
    const { GET } = await import("../app/ads.txt/route");
    expect(GET().status).toBe(404);
  });

  it("reklam slotu yok, sosyal hesap yok, Organization JSON-LD'de sameAs yok", async () => {
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT", "1234567890"); // client olmadan slot tek başına bir şey açmaz
    const { ADSENSE_CLIENT, reklamSlotu } = await import("./reklam");
    expect(ADSENSE_CLIENT).toBeUndefined();
    expect(reklamSlotu("makale")).toBeUndefined();
    const { socialLinks } = await import("./site");
    expect(socialLinks).toEqual([]);
    const { organizationJsonLd } = await import("./jsonld");
    expect(Object.keys(organizationJsonLd())).toEqual([
      "@context",
      "@type",
      "@id",
      "name",
      "url",
      "email",
      "logo",
      "foundingDate",
      "founder",
    ]);
  });
});

describe("AdSense", () => {
  it("geçersiz yayıncı kimliği yok sayılır", async () => {
    const { adsenseIstemci } = await import("./reklam");
    expect(adsenseIstemci("ca-pub-1234567890123456")).toBe("ca-pub-1234567890123456");
    expect(adsenseIstemci(" ca-pub-1234567890123456 ")).toBe("ca-pub-1234567890123456");
    for (const kotu of ["", "pub-1234567890123456", "ca-pub-12ab", 'ca-pub-1234567890"><script>'])
      expect(adsenseIstemci(kotu)).toBeUndefined();
  });

  it("tanımlıysa /ads.txt Google satırını döner", async () => {
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_CLIENT", "ca-pub-1234567890123456");
    const { GET } = await import("../app/ads.txt/route");
    const yanit = GET();
    expect(yanit.status).toBe(200);
    expect(yanit.headers.get("Content-Type")).toContain("text/plain");
    expect(await yanit.text()).toBe("google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0\n");
  });

  it("slot: ortak değişken her yerde, yer bazındaki değişken onu ezer", async () => {
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_CLIENT", "ca-pub-1234567890123456");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT", "1111111111");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_TEST", "2222222222");
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_SLOT_HEDIYE", "geçersiz");
    const { reklamSlotu } = await import("./reklam");
    expect(reklamSlotu("makale")).toBe("1111111111");
    expect(reklamSlotu("hediye")).toBe("1111111111");
    expect(reklamSlotu("test")).toBe("2222222222");
  });

  it("CSP'ye yalnızca tanımlıysa Google reklam alan adları ve frame-src eklenir", async () => {
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_CLIENT", "ca-pub-1234567890123456");
    const { csp } = await cspAl();
    const yonerge = (ad: string) => csp.split("; ").find((y) => y.startsWith(`${ad} `)) ?? "";
    expect(yonerge("script-src")).toContain("https://pagead2.googlesyndication.com");
    expect(yonerge("script-src")).toContain("https://adservice.google.com");
    expect(yonerge("frame-src")).toContain("https://googleads.g.doubleclick.net");
    expect(yonerge("frame-src")).toContain("https://*.googlesyndication.com");
    expect(yonerge("img-src")).toContain("https://*.googlesyndication.com");
    expect(yonerge("connect-src")).toContain("https://*.g.doubleclick.net");
    // Kalan sıkı kurallar korunur
    for (const y of ["default-src 'self'", "object-src 'none'", "frame-ancestors 'none'", "base-uri 'self'"])
      expect(csp.split("; ")).toContain(y);
    expect(csp).not.toContain("'unsafe-eval'");
  });

  it("geçersiz kimlikte CSP değişmez", async () => {
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_CLIENT", "pub-123");
    const { csp } = await cspAl();
    expect(csp).toBe(ESKI_CSP);
  });
});

describe("sosyal hesaplar", () => {
  it("sadece https ve ilgili alan adındaki profil adresleri kabul edilir", async () => {
    const { socialUrl } = await import("./site");
    expect(socialUrl("Instagram", "https://www.instagram.com/sosyaleglence")).toBe(
      "https://www.instagram.com/sosyaleglence",
    );
    expect(socialUrl("TikTok", "https://www.tiktok.com/@sosyaleglence")).toBe("https://www.tiktok.com/@sosyaleglence");
    expect(socialUrl("X", "https://x.com/sosyaleglence")).toBe("https://x.com/sosyaleglence");
    expect(socialUrl("X", "https://twitter.com/sosyaleglence")).toBe("https://twitter.com/sosyaleglence");
    for (const [ad, kotu] of [
      ["Instagram", "http://www.instagram.com/sosyaleglence"],
      ["Instagram", "https://instagram.com.evil.example/sosyaleglence"],
      ["Instagram", "https://www.instagram.com/"],
      ["TikTok", "https://www.instagram.com/sosyaleglence"],
      ["X", "javascript:alert(1)"],
      ["X", "https://kullanici:sifre@x.com/sosyaleglence"],
      ["X", "x.com/sosyaleglence"],
      ["X", "   "],
    ] as const)
      expect(socialUrl(ad, kotu), kotu).toBeUndefined();
  });

  it("tanımlı hesaplar footer listesine ve Organization sameAs alanına girer", async () => {
    vi.stubEnv("NEXT_PUBLIC_INSTAGRAM_URL", "https://www.instagram.com/sosyaleglence");
    vi.stubEnv("NEXT_PUBLIC_X_URL", "http://x.com/gecersiz");
    const { socialLinks } = await import("./site");
    expect(socialLinks).toEqual([{ name: "Instagram", href: "https://www.instagram.com/sosyaleglence" }]);
    const { organizationJsonLd } = await import("./jsonld");
    expect(organizationJsonLd().sameAs).toEqual(["https://www.instagram.com/sosyaleglence"]);
  });
});
