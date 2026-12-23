import { ImageResponse } from "next/og";
import { polls } from "@/content/polls";
import { loadOgFonts } from "@/lib/og/og";
import { GununSorusuKarti } from "@/lib/og/og-sosyal";
import { GORSEL_OLCU, gorselBicimiMi, gunCoz, gunEtiketi, gununAnketi } from "@/lib/sosyal-kart";
import { IMMUTABLE_IMAGE_CACHE, badRequest, guardRender, notFound } from "../../../_lib/guard";

/**
 * Günün sorusu sosyal medya görseli: /api/sosyal/gunun-sorusu/gonderi|story?gun=YYYY-MM-DD.
 * Soru, sitedeki /gunun-sorusu ile aynı eşlemeyle tarihten seçilir; aynı adres her zaman aynı görseli verir.
 */
export async function GET(request: Request, ctx: RouteContext<"/api/sosyal/gunun-sorusu/[bicim]">) {
  const { bicim } = await ctx.params;
  if (!gorselBicimiMi(bicim)) return notFound();
  const gun = gunCoz(new URL(request.url).searchParams.get("gun"));
  if (gun === null) return badRequest("gun parametresi YYYY-MM-DD biçiminde geçerli bir tarih olmalı");
  // Geçersiz istekler hız sınırı sayacına (Redis'e) hiç gitmesin
  const engel = await guardRender(request);
  if (engel) return engel;

  return new ImageResponse(
    <GununSorusuKarti poll={gununAnketi(polls, gun)} tarih={gunEtiketi(gun)} story={bicim === "story"} />,
    { ...GORSEL_OLCU[bicim], fonts: await loadOgFonts(), headers: { "Cache-Control": IMMUTABLE_IMAGE_CACHE } },
  );
}
