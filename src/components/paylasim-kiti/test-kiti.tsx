"use client";

import { useId, useState } from "react";
import type { SosyalMetin } from "@/lib/sosyal-metin";
import { AciklamaKutusu, GorselKarti } from "./kit-parcalari";

type KitKarti = { yol: string; dosya: string; etiket: string };
type Karusel = { kartlar: KitKarti[]; metin: SosyalMetin };

export type KitTesti = {
  slug: string;
  title: string;
  emoji: string;
  tanitim: Karusel;
  sonuclar: Karusel;
};

const TURLER = [
  { id: "tanitim", ad: "Tanıtım karuseli", aciklama: "Kapak, ilk 3 soru ve “Sonucunu öğren” kartı." },
  { id: "sonuclar", ad: "Sonuç karuseli", aciklama: "“Sen hangisisin?” kapağı ve her sonuç tipi için bir kart." },
] as const;

type Tur = (typeof TURLER)[number]["id"];

/**
 * Test seçici: seçilen testin tanıtım ya da sonuç karuselini gösterir. Aynı anda tek karusel çizilir; görsel üretimi
 * pahalı ve hız sınırlı olduğu için tüm testlerin kartları birden istenmez.
 */
export function TestKiti({ testler, varsayilan }: { testler: KitTesti[]; varsayilan: string }) {
  const [slug, setSlug] = useState(varsayilan);
  const [tur, setTur] = useState<Tur>("tanitim");
  const seciciId = useId();
  const test = testler.find((t) => t.slug === slug) ?? testler[0];
  const karusel = test[tur];

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-1 flex-col gap-1.5">
          <label htmlFor={seciciId} className="font-display font-bold">
            Test
          </label>
          <select
            id={seciciId}
            value={test.slug}
            onChange={(e) => setSlug(e.target.value)}
            className="min-h-11 rounded-xl border-2 border-plum bg-white px-3 text-base"
          >
            {testler.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.emoji} {t.title}
              </option>
            ))}
          </select>
        </div>
        <fieldset className="flex gap-2">
          <legend className="sr-only">Karusel türü</legend>
          {TURLER.map((t) => (
            <label
              key={t.id}
              className="sticker sticker-press flex min-h-11 cursor-pointer items-center rounded-xl bg-white px-3 font-display text-sm font-bold has-[:checked]:bg-butter has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-cherry"
            >
              <input
                type="radio"
                name="karusel-turu"
                value={t.id}
                checked={tur === t.id}
                onChange={() => setTur(t.id)}
                className="sr-only"
              />
              {t.ad}
            </label>
          ))}
        </fieldset>
      </div>
      <p className="text-plum-soft">{TURLER.find((t) => t.id === tur)?.aciklama}</p>

      <ul className="-mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-4" aria-label={`${test.title}: karusel kartları`}>
        {karusel.kartlar.map((k, i) => (
          <li key={k.yol} className="w-60 shrink-0 snap-start sm:w-64">
            <GorselKarti {...k} etiket={`${i + 1}. ${k.etiket}`} genislik={1080} yukseklik={1350} />
          </li>
        ))}
      </ul>

      <AciklamaKutusu metin={karusel.metin} />
    </div>
  );
}
