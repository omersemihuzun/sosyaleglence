import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

async function basliklar() {
  const { default: config } = await import("../../next.config");
  const kurallar = await config.headers!();
  return Object.fromEntries(kurallar[0].headers.map((h) => [h.key, h.value]));
}

describe("güvenlik başlıkları", () => {
  it("production'da beklenen başlıkların hepsi var", async () => {
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_CLIENT", undefined);
    vi.stubEnv("NEXT_PUBLIC_GA_ID", undefined);
    const b = await basliklar();
    expect(b["X-Content-Type-Options"]).toBe("nosniff");
    expect(b["Referrer-Policy"]).toBe("strict-origin-when-cross-origin");
    expect(b["X-Frame-Options"]).toBe("DENY");
    expect(b["Cross-Origin-Opener-Policy"]).toBe("same-origin-allow-popups");
    expect(b["Strict-Transport-Security"]).toBe("max-age=31536000");
    // Kaldırılmış FLoC özelliği konsol uyarısı üretmesin; reklam API'leri (browsing-topics) kapatılmasın
    expect(b["Permissions-Policy"]).not.toContain("interest-cohort");
    expect(b["Permissions-Policy"]).not.toContain("browsing-topics");
    expect(b["Permissions-Policy"]).toContain("camera=()");
  });

  it("AdSense açıkken izin mesajı ve reklam çerçevesi alan adları CSP'de", async () => {
    vi.stubEnv("NEXT_PUBLIC_ADSENSE_CLIENT", "ca-pub-1234567890123456");
    const csp = (await basliklar())["Content-Security-Policy"];
    const yonerge = (ad: string) => csp.split("; ").find((y) => y.startsWith(`${ad} `)) ?? "";
    for (const ad of ["script-src", "connect-src", "frame-src"])
      expect(yonerge(ad), ad).toContain("https://fundingchoicesmessages.google.com");
    expect(yonerge("frame-src")).toContain("https://td.doubleclick.net");
    expect(yonerge("frame-src")).toContain("https://*.g.doubleclick.net");
    expect(yonerge("connect-src")).toContain("https://csi.gstatic.com");
    // Canlıda çalışan önceki alan adları korunur
    for (const eski of [
      "https://pagead2.googlesyndication.com",
      "https://adservice.google.com.tr",
      "https://*.adtrafficquality.google",
    ])
      expect(yonerge("script-src")).toContain(eski);
  });
});
