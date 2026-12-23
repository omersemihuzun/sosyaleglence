import Link from "next/link";
import { getTest } from "@/content/tests";

/**
 * Yayına en son giren altı test (en yenisi başta). Test verisinde yayın tarihi alanı yok ve listeleme sırası
 * yeni testleri sona değil araya ekliyor; bu yüzden liste burada elle tutulur. Yeni test çıkınca başa eklenir.
 */
const YENI_TESTLER = [
  "ne-kadar-dramatiksin-testi",
  "ne-kadar-inatcisin-testi",
  "ne-kadar-romantiksin-testi",
  "exine-yazar-misin-testi",
  "kayinvalide-uyumu-testi",
  "boomer-testi",
];

type Oge = { etiket: string; metin: string; href: string };

function ogeler(): Oge[] {
  const yeni: Oge[] = YENI_TESTLER.flatMap((slug) => {
    const t = getTest(slug);
    return t ? [{ etiket: "Yeni test", metin: `${t.emoji} ${t.title}`, href: `/testler/${t.slug}` }] : [];
  });
  return [
    ...yeni.slice(0, 2),
    { etiket: "Her gün", metin: "📅 Günün sorusu", href: "/gunun-sorusu" },
    ...yeni.slice(2, 4),
    { etiket: "14 Şubat", metin: "💘 Sevgililer Günü oyunları ve hediyeleri", href: "/sevgililer-gunu" },
    ...yeni.slice(4),
    { etiket: "Oylama", metin: "🗳️ Sıradaki testi sen seç", href: "/oneri" },
  ];
}

function Liste({ items, kopya }: { items: Oge[]; kopya?: boolean }) {
  return (
    <ul
      className={`flex shrink-0 items-center ${kopya ? "bant-kopya" : ""}`}
      // Kopya yalnızca dikişsiz döngü için: ekran okuyucu ve klavye onu hiç görmez
      aria-hidden={kopya || undefined}
      inert={kopya || undefined}
    >
      {items.map((o) => (
        <li key={o.href} className="flex shrink-0 items-center">
          <Link
            href={o.href}
            className="inline-flex min-h-11 items-center gap-2.5 px-3 whitespace-nowrap text-paper hover:text-butter hover:underline"
          >
            <span className="rounded-full bg-butter px-2 py-0.5 text-[11px] font-bold tracking-[0.06em] text-plum uppercase">
              {o.etiket}
            </span>
            <span className="font-display text-[15px] font-bold">{o.metin}</span>
          </Link>
          <span aria-hidden className="px-2 text-butter">
            ✶
          </span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Hero altındaki kayan şerit. Saf CSS animasyonu (globals.css `.bant-*`); JavaScript yok.
 * Üzerine gelince/odaklanınca durur, "Durdur" kutusu kalıcı olarak durdurur;
 * hareket azaltma tercihinde kopya gizlenir ve şerit elle kaydırılan liste olur.
 */
export function KayanBant() {
  const items = ogeler();
  return (
    <section aria-label="Yeni ve güncel" className="bant flex border-y-2 border-plum bg-plum">
      <div className="bant-pencere min-w-0 flex-1 overflow-hidden">
        <div className="bant-iz">
          <Liste items={items} />
          <Liste items={items} kopya />
        </div>
      </div>
      <label className="bant-kontrol flex min-h-11 shrink-0 cursor-pointer items-center gap-2 border-l-2 border-paper/30 px-3 text-sm font-bold text-paper">
        <input type="checkbox" className="bant-dur size-4 accent-butter" />
        Durdur
      </label>
    </section>
  );
}
