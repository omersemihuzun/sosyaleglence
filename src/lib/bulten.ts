/**
 * Haftalık e-posta bülteni: istemci ve sunucunun ortak kullandığı, sır içermeyen parçalar.
 *
 * Görünürlük bayrağı `NEXT_PUBLIC_BULTEN_ACIK=1` tarayıcı paketine build sırasında gömülür; sır değildir.
 * Asıl gönderim sırları (RESEND_API_KEY, BULTEN_GONDEREN, BULTEN_GIZLI) yalnızca sunucuda ve gönderim betiğinde
 * okunur, bu dosyaya girmez. Bayrak kapalıyken form hiçbir yerde çizilmez; /bulten sayfası "yakında" der.
 * Ayrıntılar: docs/operasyon.md#haftalık-bülten
 */

export const BULTEN_ACIK = process.env.NEXT_PUBLIC_BULTEN_ACIK === "1";

/** Onay kutusunun metni. Değişirse ONAY_SURUMU da değişmeli: her abonede hangi metni onayladığı saklanır. */
export const ONAY_METNI =
  "Haftalık bülteni almak istiyorum. E-postamın bu amaçla işlenmesine ilişkin aydınlatma metnini okudum.";
export const ONAY_SURUMU = "2026-12-23";

/** Doğrulama bağlantısının ve bekleyen kaydın ömrü */
export const ONAY_SURESI_SAAT = 48;

/** RFC 5321'e göre bir adresin en fazla uzunluğu */
export const EPOSTA_MAKS = 254;

/**
 * Makul bir e-posta kalıbı: yerel kısımda yaygın karakterler (nokta başta/sonda ya da art arda olamaz), alan adında
 * en az bir nokta, harf/rakam/tire etiketler ve en az iki harfli uzantı. Uluslararası alan adları punycode (xn--)
 * biçiminde kabul edilir. Boşluk, tırnak, açılı ayraç ve satır sonu hiçbir zaman geçmez.
 */
const EPOSTA =
  /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{0,61}[a-z0-9]$/;

/** Girdiyi kırpar ve küçük harfe çevirir; geçerli bir adres değilse null. Aynı kişi iki kez abone olmasın diye tek biçim. */
export function epostaNormalize(ham: unknown): string | null {
  if (typeof ham !== "string") return null;
  const v = ham.trim().toLowerCase();
  if (v.length < 6 || v.length > EPOSTA_MAKS) return null;
  const [yerel] = v.split("@");
  if (yerel.length > 64) return null;
  return EPOSTA.test(v) ? v : null;
}
