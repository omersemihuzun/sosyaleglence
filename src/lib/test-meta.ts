import type { Test } from "@/lib/types";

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
