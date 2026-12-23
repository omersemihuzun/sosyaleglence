import Link from "next/link";
import { KartEtiketi, TarihBlogu, YeniRozeti } from "@/components/shared/kart-parcalari";
import { articles, readingMinutes } from "@/content/articles";
import type { Article } from "@/content/articles/types";
import { onColor } from "@/lib/color";
import { enYeniler } from "@/lib/yenilik";

/** "Yeni" rozeti: güncelleme tarihine göre en yeni dört rehber (saatten bağımsız, her build'de aynı). */
const YENI = new Set(enYeniler(articles, (a) => a.updated).map((a) => a.slug));

export function ArticleCard({ article, tilt = 0 }: { article: Article; tilt?: number }) {
  const renk = onColor(article.color).background;
  return (
    <Link
      href={`/rehber/${article.slug}`}
      className="sticker sticker-press group flex h-full flex-col overflow-hidden bg-white"
      style={{ rotate: `${tilt}deg` }}
    >
      <div className="relative h-24 shrink-0 border-b-2 border-plum" style={{ background: renk }}>
        <span className="absolute top-3 left-3">
          <KartEtiketi>{readingMinutes(article)} dk okuma</KartEtiketi>
        </span>
        {YENI.has(article.slug) && (
          <span className="absolute top-2.5 right-3">
            <YeniRozeti />
          </span>
        )}
        <span
          aria-hidden
          className="absolute right-4 bottom-1.5 -rotate-[8deg] text-6xl leading-none drop-shadow-[2px_3px_0_rgb(43_16_48/0.35)] transition-transform duration-150 group-hover:-rotate-[2deg] group-focus-visible:-rotate-[2deg]"
        >
          {article.emoji}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="font-display text-xl leading-tight font-bold text-balance">{article.title}</h3>
        <p className="mt-2 flex-1 text-[15px] leading-relaxed text-plum-soft">{article.excerpt}</p>
        <div className="mt-5 flex items-center justify-between gap-3 border-t-2 border-dashed border-line pt-4">
          <TarihBlogu iso={article.updated} etiket="Güncellendi" />
          <span className="shrink-0 rounded-full bg-cherry px-4 py-1.5 font-display text-[15px] font-bold text-white transition-colors group-hover:bg-cherry-dark group-focus-visible:bg-cherry-dark">
            Oku
          </span>
        </div>
      </div>
    </Link>
  );
}

/** Makale içi ve test sayfasındaki çağrı kartı */
export function ArticleCta({ href, label, text }: { href: string; label: string; text: string }) {
  return (
    <Link
      href={href}
      className="sticker sticker-press my-8 flex flex-col gap-2 bg-butter p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
    >
      <span>
        <span className="block font-display text-xl font-bold">{label}</span>
        <span className="mt-1 block text-[15px] leading-snug">{text}</span>
      </span>
      <span className="shrink-0 rounded-full border-2 border-plum bg-cherry px-5 py-2 font-display font-bold text-white">
        Başla
      </span>
    </Link>
  );
}
