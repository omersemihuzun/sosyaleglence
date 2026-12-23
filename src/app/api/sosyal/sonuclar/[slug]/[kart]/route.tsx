import { ImageResponse } from "next/og";
import { getTest } from "@/content/tests";
import { loadOgFonts } from "@/lib/og/og";
import { SonucKapak, SonucKarti } from "@/lib/og/og-sosyal";
import { GORSEL_OLCU } from "@/lib/sosyal-kart";
import { IMMUTABLE_IMAGE_CACHE, guardRender, notFound } from "../../../../_lib/guard";

/** Sonuç profilleri karuseli (1080×1350): kapak ("Sen hangisisin?") | <sonuç id> */
export async function GET(request: Request, ctx: RouteContext<"/api/sosyal/sonuclar/[slug]/[kart]">) {
  const { slug, kart } = await ctx.params;
  const test = getTest(slug);
  const sira = test ? test.results.findIndex((r) => r.id === kart) : -1;
  if (!test || (kart !== "kapak" && sira === -1)) return notFound();
  // Bilinmeyen adresler hız sınırı sayacına (Redis'e) hiç gitmesin
  const engel = await guardRender(request);
  if (engel) return engel;

  return new ImageResponse(
    kart === "kapak" ? (
      <SonucKapak test={test} />
    ) : (
      <SonucKarti test={test} result={test.results[sira]} sira={sira + 1} />
    ),
    { ...GORSEL_OLCU.gonderi, fonts: await loadOgFonts(), headers: { "Cache-Control": IMMUTABLE_IMAGE_CACHE } },
  );
}
