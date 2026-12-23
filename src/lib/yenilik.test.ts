import { describe, expect, it } from "vitest";
import { tests } from "@/content/tests";
import { articles } from "@/content/articles";
import { yeniMi, yeniTestler } from "./test-meta";
import { enYeniler, tarihParcalari } from "./yenilik";

const t = (slug: string, eklendi?: string) => ({ slug, eklendi });

describe("enYeniler", () => {
  it("tarihe göre en yeniden eskiye sıralar ve ilk dördü alır", () => {
    const liste = [t("a", "2026-01-01"), t("b", "2026-03-01"), t("c", "2026-02-01"), t("d", "2025-12-31")];
    liste.push(t("e", "2026-04-01"));
    expect(enYeniler(liste, (x) => x.eklendi).map((x) => x.slug)).toEqual(["e", "b", "c", "a"]);
  });

  it("aynı günde listede sonra gelen daha yeni sayılır", () => {
    const liste = [t("a", "2026-01-01"), t("b", "2026-01-01"), t("c", "2026-01-01")];
    expect(enYeniler(liste, (x) => x.eklendi, 2).map((x) => x.slug)).toEqual(["c", "b"]);
  });

  it("tarihsiz ya da bozuk tarihli öğeyi seçmez", () => {
    const liste = [t("a"), t("b", "dün"), t("c", "2026-01-01")];
    expect(enYeniler(liste, (x) => x.eklendi).map((x) => x.slug)).toEqual(["c"]);
  });

  it("girdiyi değiştirmez", () => {
    const liste = [t("a", "2026-01-01"), t("b", "2026-02-01")];
    enYeniler(liste, (x) => x.eklendi);
    expect(liste.map((x) => x.slug)).toEqual(["a", "b"]);
  });
});

describe("yeniMi", () => {
  const liste = [
    t("eski", "2025-01-01"),
    t("x1", "2026-01-01"),
    t("x2", "2026-01-02"),
    t("x3", "2026-01-03"),
    t("x4", "2026-01-04"),
  ];
  it("en yeni dört test yeni, beşinci değil", () => {
    expect(liste.filter((x) => yeniMi(x, liste)).map((x) => x.slug)).toEqual(["x1", "x2", "x3", "x4"]);
    expect(yeniMi(t("eski"), liste)).toBe(false);
  });
});

describe("içerik tarihleri", () => {
  it("her testin geçerli bir eklenme tarihi var", () => {
    for (const test of tests) expect(tarihParcalari(test.eklendi ?? ""), test.slug).not.toBeNull();
  });

  it("yeni eklenenler şeridi dört test gösterir, sıralama kararlı", () => {
    const yeni = yeniTestler(tests);
    expect(yeni).toHaveLength(4);
    expect(yeniTestler([...tests])).toEqual(yeni);
    for (let i = 1; i < yeni.length; i++) expect(yeni[i - 1].eklendi! >= yeni[i].eklendi!).toBe(true);
  });

  it("her makalenin güncelleme tarihi okunabilir", () => {
    for (const a of articles) expect(tarihParcalari(a.updated), a.slug).not.toBeNull();
  });
});

describe("tarihParcalari", () => {
  it("Türkçe ay kısaltması üretir", () => {
    expect(tarihParcalari("2026-12-22")).toEqual({ gun: 22, ay: "Ara", ayUzun: "Aralık", yil: 2026 });
    expect(tarihParcalari("2026-02-05")?.ay).toBe("Şub");
  });
  it("geçersiz tarihte null", () => {
    expect(tarihParcalari("2026-13-01")).toBeNull();
    expect(tarihParcalari("22.12.2026")).toBeNull();
  });
});
