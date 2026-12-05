import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe("stores", () => {
  it("her mağaza için arama adresini kodlayarak üretir", async () => {
    const { stores } = await import("./shop");
    const q = "kişiye özel kupa & set";
    const urls = Object.fromEntries(stores.map((s) => [s.id, new URL(s.url(q))]));
    expect(urls.trendyol.hostname).toBe("www.trendyol.com");
    expect(urls.trendyol.searchParams.get("q")).toBe(q);
    expect(urls.hepsiburada.hostname).toBe("www.hepsiburada.com");
    expect(urls.hepsiburada.searchParams.get("q")).toBe(q);
    expect(urls.amazon.hostname).toBe("www.amazon.com.tr");
    expect(urls.amazon.searchParams.get("k")).toBe(q);
    expect(urls.amazon.searchParams.has("tag")).toBe(false);
  });

  it("NEXT_PUBLIC_AMAZON_TAG tanımlıysa Amazon linkine ekler", async () => {
    vi.stubEnv("NEXT_PUBLIC_AMAZON_TAG", "deneme-21");
    const { stores } = await import("./shop");
    const amazon = stores.find((s) => s.id === "amazon")!;
    expect(new URL(amazon.url("kahve")).searchParams.get("tag")).toBe("deneme-21");
  });

  it("affiliate değişkenleri yokken adresler birebir eskisi gibi", async () => {
    vi.stubEnv("NEXT_PUBLIC_TRENDYOL_AFF_PARAMS", undefined);
    vi.stubEnv("NEXT_PUBLIC_HEPSIBURADA_AFF_PARAMS", undefined);
    vi.stubEnv("NEXT_PUBLIC_AMAZON_TAG", undefined);
    const { stores } = await import("./shop");
    const urls = Object.fromEntries(stores.map((s) => [s.id, s.url("kupa & set")]));
    expect(urls).toEqual({
      trendyol: "https://www.trendyol.com/sr?q=kupa%20%26%20set",
      hepsiburada: "https://www.hepsiburada.com/ara?q=kupa%20%26%20set",
      amazon: "https://www.amazon.com.tr/s?k=kupa%20%26%20set",
    });
  });

  it("Trendyol ve Hepsiburada affiliate parametrelerini kendi linkine ekler", async () => {
    vi.stubEnv("NEXT_PUBLIC_TRENDYOL_AFF_PARAMS", "utm_source=sosyal&aff_id=42");
    vi.stubEnv("NEXT_PUBLIC_HEPSIBURADA_AFF_PARAMS", "?wt_af=hb 1");
    const { stores } = await import("./shop");
    const urls = Object.fromEntries(stores.map((s) => [s.id, new URL(s.url("kupa & set"))]));
    expect(urls.trendyol.searchParams.get("q")).toBe("kupa & set");
    expect(urls.trendyol.searchParams.get("utm_source")).toBe("sosyal");
    expect(urls.trendyol.searchParams.get("aff_id")).toBe("42");
    expect(urls.trendyol.searchParams.has("wt_af")).toBe(false);
    expect(urls.hepsiburada.searchParams.get("q")).toBe("kupa & set");
    expect(urls.hepsiburada.searchParams.get("wt_af")).toBe("hb 1");
    expect(urls.hepsiburada.searchParams.has("aff_id")).toBe(false);
    expect([...urls.amazon.searchParams.keys()]).toEqual(["k"]);
  });

  it("affiliate parametreleri arama terimini ezemez, boş değer adresi değiştirmez", async () => {
    const { withAffParams } = await import("./shop");
    const base = "https://www.trendyol.com/sr?q=kahve";
    expect(withAffParams(base, undefined)).toBe(base);
    expect(withAffParams(base, "")).toBe(base);
    expect(withAffParams(base, "  ")).toBe(base);
    expect(withAffParams(base, "&=x")).toBe(base);
    const u = new URL(withAffParams(base, "q=baska&aff=1"));
    expect(u.searchParams.getAll("q")).toEqual(["kahve"]);
    expect(u.searchParams.get("aff")).toBe("1");
    // Değerler kodlanır: parametre ile yeni bir adres ya da parça enjekte edilemez
    expect(new URL(withAffParams(base, "a=1#x")).hash).toBe("");
  });

  it("tüm adresler https", async () => {
    const { stores } = await import("./shop");
    for (const s of stores) expect(new URL(s.url("x")).protocol).toBe("https:");
  });
});
