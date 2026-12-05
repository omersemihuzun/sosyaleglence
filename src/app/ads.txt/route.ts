import { ADSENSE_CLIENT, adsTxt } from "@/lib/reklam";

/**
 * /ads.txt: AdSense yayıncı beyanı. NEXT_PUBLIC_ADSENSE_CLIENT tanımlı değilse dosya yok (404).
 * Değer build sırasında okunur; sayfa statik üretilir.
 */
export function GET() {
  if (!ADSENSE_CLIENT) return new Response("Not Found", { status: 404 });
  return new Response(adsTxt(ADSENSE_CLIENT), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
