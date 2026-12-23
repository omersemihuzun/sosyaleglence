import { ImageResponse } from "next/og";
import { getKonu, konuIcerikSayisi, konular } from "@/content/konular";
import { onColor } from "@/lib/color";
import { loadOgFonts } from "@/lib/og/og";
import { OgSectionCard } from "@/lib/og/og-brand";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Sosyal Eğlence konu sayfası";

export function generateStaticParams() {
  return konular.map((k) => ({ slug: k.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const k = getKonu(slug)!;
  const n = k.baslik.length;
  const titleSize = n > 36 ? 64 : n > 24 ? 76 : 88;
  return new ImageResponse(
    <OgSectionCard
      title={k.baslik}
      subtitle={`${k.ozet} ${konuIcerikSayisi(k)} test, rehber ve oyun tek sayfada.`}
      emojis={[k.emoji, "🧭"]}
      accent={onColor(k.renk).background}
      titleSize={titleSize}
    />,
    { ...size, fonts: await loadOgFonts() },
  );
}
