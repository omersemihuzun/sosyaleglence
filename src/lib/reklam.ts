/**
 * Google AdSense ayarları. Hepsi ortam değişkeninden gelir; NEXT_PUBLIC_ADSENSE_CLIENT tanımlı ve
 * geçerli değilse reklamla ilgili hiçbir şey (script, alan, /ads.txt, CSP izni) devreye girmez.
 * Ayrıntılar: docs/gelir-ve-sosyal.md
 *
 * Not: NEXT_PUBLIC_ değişkenleri tarayıcı paketine build sırasında gömülür; bunun için her biri
 * `process.env.NEXT_PUBLIC_...` biçiminde açıkça yazılmalı (dinamik erişim gömülmez).
 */

/** "ca-pub-1234567890123456" biçimini doğrular; geçersizse undefined */
export function adsenseIstemci(ham: string | undefined): string | undefined {
  const v = ham?.trim();
  return v && /^ca-pub-\d{10,20}$/.test(v) ? v : undefined;
}

export const ADSENSE_CLIENT = adsenseIstemci(process.env.NEXT_PUBLIC_ADSENSE_CLIENT);

/** ads.txt satırı: yayıncı kimliği "ca-" öneki olmadan yazılır. f08c47fec0942fa0 Google'ın sabit TAG kimliğidir. */
export function adsTxt(client: string) {
  return `google.com, ${client.replace(/^ca-/, "")}, DIRECT, f08c47fec0942fa0\n`;
}

export type ReklamYeri = "makale" | "hediye" | "test";

function slotNo(ham: string | undefined) {
  const v = ham?.trim();
  return v && /^\d{5,20}$/.test(v) ? v : undefined;
}

/**
 * Reklam birimi (slot) kimlikleri. Tek bir duyarlı birim yeter: NEXT_PUBLIC_ADSENSE_SLOT her yerde kullanılır.
 * Yer bazında ayrı rapor istenirse ilgili değişken o yerin birimini ezer. Slot yoksa o alan çizilmez.
 */
const varsayilanSlot = slotNo(process.env.NEXT_PUBLIC_ADSENSE_SLOT);
const slotlar: Record<ReklamYeri, string | undefined> = {
  makale: slotNo(process.env.NEXT_PUBLIC_ADSENSE_SLOT_MAKALE) ?? varsayilanSlot,
  hediye: slotNo(process.env.NEXT_PUBLIC_ADSENSE_SLOT_HEDIYE) ?? varsayilanSlot,
  test: slotNo(process.env.NEXT_PUBLIC_ADSENSE_SLOT_TEST) ?? varsayilanSlot,
};

export function reklamSlotu(yer: ReklamYeri): string | undefined {
  return ADSENSE_CLIENT ? slotlar[yer] : undefined;
}
