import { getBracket } from "@/content/brackets";
import { getCiftOyunu } from "@/content/cift";
import { ID } from "@/lib/server/redis";

/** Oyun hunisi olayı: çift oyunları ve eleme turnuvaları için başlatma / bitirme sayacı. */
type OyunOlayi = { tur: "cift" | "eleme"; slug: string; olay: "basla" | "bitir" };

const BILINEN: Record<OyunOlayi["tur"], (slug: string) => unknown> = {
  cift: getCiftOyunu,
  eleme: getBracket,
};

/** Gövdeyi doğrular: tür ve olay sabit listeden, slug içerik beyaz listesinden. Geçersizse null. */
export function oyunOlayiniDogrula(body: unknown): OyunOlayi | null {
  if (!body || typeof body !== "object") return null;
  const { tur, slug, olay } = body as Record<string, unknown>;
  if (tur !== "cift" && tur !== "eleme") return null;
  if (olay !== "basla" && olay !== "bitir") return null;
  if (typeof slug !== "string" || !ID.test(slug) || !BILINEN[tur](slug)) return null;
  return { tur, slug, olay };
}

/** Redis hash anahtarı; alanlar: basla, bitir */
export const oyunAnahtari = (o: Pick<OyunOlayi, "tur" | "slug">) => `o:${o.tur}:${o.slug}`;
