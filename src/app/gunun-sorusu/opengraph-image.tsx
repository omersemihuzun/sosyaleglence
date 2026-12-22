import { ImageResponse } from "next/og";
import { loadOgFonts } from "@/lib/og/og";
import { OgSectionCard } from "@/lib/og/og-brand";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Günün sorusu: her gün yeni bir Bunu mu O mu sorusu";

export default async function Image() {
  return new ImageResponse(
    <OgSectionCard
      title="Günün sorusu: sen hangisini seçerdin?"
      subtitle="Her gün yeni bir ikilem. Birini seç, herkesin ne dediğini gör, her gün gel serini büyüt."
      emojis={["📅", "⚖️", "🔥"]}
    />,
    { ...size, fonts: await loadOgFonts() },
  );
}
