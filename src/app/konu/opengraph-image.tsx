import { ImageResponse } from "next/og";
import { loadOgFonts } from "@/lib/og/og";
import { OgSectionCard } from "@/lib/og/og-brand";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Sosyal Eğlence konular";

export default async function Image() {
  return new ImageResponse(
    <OgSectionCard
      title="Ne merak ediyorsan, bir konu sayfası var."
      subtitle="Kıskançlık, flört, ayrılık, arkadaşlık ve daha fazlası: testler, rehberler ve oyunlar konu konu."
      emojis={["🧭", "👀", "💌"]}
      accent="#FFE066"
      titleSize={72}
    />,
    { ...size, fonts: await loadOgFonts() },
  );
}
