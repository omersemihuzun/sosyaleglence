export const site = {
  name: "Sosyal Eğlence",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://sosyaleglence.com",
  description:
    "İlişki ve kişilik testleri, sevdiklerine göre hediye önerileri. Kendini tanı, sonucunu paylaş, doğru hediyeyi bul.",
  email: "omeruzunsemih@gmail.com",
};

export type SocialName = "Instagram" | "TikTok" | "X";

/** Her hesap için kabul edilen alan adları: başka bir siteye ya da http adrese giden değer yok sayılır */
const socialHosts: Record<SocialName, string[]> = {
  Instagram: ["instagram.com", "www.instagram.com"],
  TikTok: ["tiktok.com", "www.tiktok.com"],
  X: ["x.com", "www.x.com", "twitter.com", "www.twitter.com"],
};

/** Profil adresini doğrular: https, ilgili alan adı ve boş olmayan bir yol. Geçersizse undefined. */
export function socialUrl(name: SocialName, raw: string | undefined): string | undefined {
  if (!raw?.trim()) return undefined;
  try {
    const u = new URL(raw.trim());
    if (u.protocol !== "https:" || !socialHosts[name].includes(u.hostname) || u.pathname.length < 2) return undefined;
    if (u.username || u.password) return undefined;
    return u.toString();
  } catch {
    return undefined;
  }
}

/**
 * Sosyal medya hesapları ortam değişkenlerinden gelir (docs/gelir-ve-sosyal.md). Tanımlı olmayan ya da
 * doğrulamadan geçmeyen hesap sitede (footer, Organization JSON-LD sameAs) hiç görünmez.
 */
const socialAccounts: [SocialName, string | undefined][] = [
  ["Instagram", socialUrl("Instagram", process.env.NEXT_PUBLIC_INSTAGRAM_URL)],
  ["TikTok", socialUrl("TikTok", process.env.NEXT_PUBLIC_TIKTOK_URL)],
  ["X", socialUrl("X", process.env.NEXT_PUBLIC_X_URL)],
];

export const socialLinks = socialAccounts.flatMap(([name, href]) => (href ? [{ name, href }] : []));

export function absoluteUrl(path: string) {
  return new URL(path, site.url).toString();
}
