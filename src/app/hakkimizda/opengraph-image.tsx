import { ImageResponse } from "next/og";
import { loadOgFonts } from "@/lib/og/og";
import { OgSectionCard } from "@/lib/og/og-brand";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Sosyal Eğlence hakkında";

export default async function Image() {
  return new ImageResponse(
    <OgSectionCard
      title="Hakkımızda"
      subtitle="Testleri kim hazırlıyor, nasıl puanlanıyor ve verilerin nasıl korunuyor?"
      emojis={["👋", "🧠", "🔒"]}
    />,
    { ...size, fonts: await loadOgFonts() },
  );
}
