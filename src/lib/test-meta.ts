import type { Test } from "@/lib/types";
import { enYeniler, YENI_ADET } from "@/lib/yenilik";

type Kategori = Test["category"];

/** Kart rozetinde ve liste süzgecinde görünen kategori adları; `id` HTML özniteliğinde kullanılır (ASCII). */
export const kategoriler: Record<Kategori, { id: string; label: string }> = {
  ilişki: { id: "iliski", label: "İlişki" },
  kişilik: { id: "kisilik", label: "Kişilik" },
  arkadaşlık: { id: "arkadaslik", label: "Arkadaşlık" },
};

/** Test giriş ekranındaki "yaklaşık N dakika" hesabıyla aynı: soru başına ~15 saniye, en az 2 dakika. */
export function tahminiDakika(test: Pick<Test, "questions">) {
  return Math.max(2, Math.round(test.questions.length * 0.25));
}

/** En son eklenen testler, en yeniden eskiye ("Yeni eklenenler" şeridi). `eklendi` alanına göre, zamandan bağımsız. */
export function yeniTestler<T extends Pick<Test, "slug" | "eklendi">>(tumu: readonly T[], adet = YENI_ADET): T[] {
  return enYeniler(tumu, (t) => t.eklendi, adet);
}

/** Kartta "Yeni" rozeti: test, tüm testler içinde en son eklenen dört testten biri mi. */
export function yeniMi(test: Pick<Test, "slug">, tumu: readonly Pick<Test, "slug" | "eklendi">[]): boolean {
  return yeniTestler(tumu).some((t) => t.slug === test.slug);
}
