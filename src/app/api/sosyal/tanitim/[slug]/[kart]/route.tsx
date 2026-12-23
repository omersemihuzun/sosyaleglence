import { ImageResponse } from "next/og";
import { getTest } from "@/content/tests";
import { loadOgFonts } from "@/lib/og/og";
import { TanitimKapak, TanitimSon, TanitimSoru } from "@/lib/og/og-sosyal";
import { GORSEL_OLCU, tanitimKartlari } from "@/lib/sosyal-kart";
import { IMMUTABLE_IMAGE_CACHE, guardRender, notFound } from "../../../../_lib/guard";

/** Test tanıtım karuseli (1080×1350): kapak | soru-1..soru-3 | son. */
export async function GET(request: Request, ctx: RouteContext<"/api/sosyal/tanitim/[slug]/[kart]">) {
  const { slug, kart } = await ctx.params;
  const test = getTest(slug);
  if (!test || !tanitimKartlari(test).includes(kart)) return notFound();
  // Bilinmeyen adresler hız sınırı sayacına (Redis'e) hiç gitmesin
  const engel = await guardRender(request);
  if (engel) return engel;

  const sira = kart.startsWith("soru-") ? Number(kart.slice(5)) : 0;
  const gorsel =
    kart === "kapak" ? (
      <TanitimKapak test={test} />
    ) : kart === "son" ? (
      <TanitimSon test={test} />
    ) : (
      <TanitimSoru test={test} soru={test.questions[sira - 1]} sira={sira} />
    );

  return new ImageResponse(gorsel, {
    ...GORSEL_OLCU.gonderi,
    fonts: await loadOgFonts(),
    headers: { "Cache-Control": IMMUTABLE_IMAGE_CACHE },
  });
}
