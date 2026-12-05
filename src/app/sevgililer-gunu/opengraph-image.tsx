import { ImageResponse } from "next/og";
import { loadOgFonts } from "@/lib/og/og";
import { OgSectionCard } from "@/lib/og/og-brand";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Sosyal Eğlence Sevgililer Günü sayfası";

export default async function Image() {
  return new ImageResponse(
    <OgSectionCard
      title="14 Şubat'ı birlikte kutlayın."
      subtitle="Sevgilinle oynayacağın oyunlar, birlikte çözülecek testler, hediye fikirleri ve randevu planları."
      emojis={["💘", "🎁", "🎡"]}
    />,
    { ...size, fonts: await loadOgFonts() },
  );
}
