import "server-only";
import { bultenAyari, type BultenAyari } from "@/lib/bulten-eposta";
import { json } from "./redis";

/**
 * Bülten uçlarının ortak sunucu parçaları. Sırlar (RESEND_API_KEY, BULTEN_GONDEREN, BULTEN_GIZLI) yalnızca burada,
 * istek anında okunur; istemci paketine girmez. Biri eksikse bülten kapalıdır ve uçlar 503 döner.
 *
 * Redis anahtarları (`<k>` = aboneKimligi: e-postanın anahtarlı özeti, adres değil):
 *   bulten:bekle:<k>  { e, s, n }   onay bekleyen kayıt, 48 saat sonra kendiliğinden silinir
 *   bulten:abone:<k>  { e, t, s }   aktif abone: e-posta, onay zamanı (ms), onay metni sürümü
 *   bulten:aboneler   küme          aktif abone kimlikleri (gönderim betiği okur)
 *   bulten:son:<k>    "1"           aynı adrese 15 dakikada en fazla bir doğrulama e-postası
 */
export function bultenSunucuAyari(): BultenAyari | null {
  return bultenAyari(process.env);
}

export const anahtar = {
  bekle: (k: string) => `bulten:bekle:${k}`,
  abone: (k: string) => `bulten:abone:${k}`,
  aboneler: "bulten:aboneler",
  son: (k: string) => `bulten:son:${k}`,
} as const;

export type BekleyenKayit = { e: string; s: string; n: string };
export type AboneKaydi = { e: string; t: number; s: string };

export const bultenKapali = () => json({ error: "Bülten şu an kapalı" }, { status: 503 });
