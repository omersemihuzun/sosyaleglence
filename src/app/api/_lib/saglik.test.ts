import type { Redis } from "@upstash/redis";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { saglikDurumu, saglikOnbellekSifirla, surumBilgisi } from "./saglik";

const sahte = (ping: () => Promise<unknown>) => ({ ping: vi.fn(ping) }) as unknown as Redis & { ping: typeof ping };

beforeEach(() => saglikOnbellekSifirla());
afterEach(() => vi.restoreAllMocks());

describe("surumBilgisi", () => {
  it("commit SHA'sını kısaltır, ortamı beyaz listeden alır", () => {
    expect(
      surumBilgisi({ VERCEL_GIT_COMMIT_SHA: "173C226ABCDEF0123456789abcdef0123456789a", VERCEL_ENV: "production" }),
    ).toEqual({ surum: "173c226abcde", ortam: "production" });
  });
  it("biçimi tutmayan değerleri basmaz", () => {
    expect(surumBilgisi({ VERCEL_GIT_COMMIT_SHA: "gizli-token-xyz", VERCEL_ENV: "<script>" })).toEqual({
      surum: "bilinmiyor",
      ortam: "yerel",
    });
    expect(surumBilgisi({})).toEqual({ surum: "bilinmiyor", ortam: "yerel" });
  });
});

describe("saglikDurumu", () => {
  it("Redis yapılandırılmamışsa site yine sağlıklı", async () => {
    expect(await saglikDurumu(null, {})).toEqual({
      durum: "iyi",
      surum: "bilinmiyor",
      ortam: "yerel",
      redis: { durum: "yapilandirilmamis" },
    });
  });

  it("ping başarılıysa çalışıyor + gecikme", async () => {
    const s = await saglikDurumu(
      sahte(async () => "PONG"),
      {},
    );
    expect(s.durum).toBe("iyi");
    expect(s.redis.durum).toBe("calisiyor");
    expect(typeof s.redis.ms).toBe("number");
  });

  it("ping hata verirse bozuk; hata kişisel veri içermeden kaydedilir", async () => {
    const kayit = vi.spyOn(console, "error").mockImplementation(() => {});
    const s = await saglikDurumu(
      sahte(async () => {
        throw new Error('fetch failed, command was: ["ping"]');
      }),
      {},
    );
    expect(s).toMatchObject({ durum: "bozuk", redis: { durum: "hata" } });
    expect(String(kayit.mock.calls[0][0])).not.toContain("command was");
  });

  it("10 saniye içinde tekrar istekte Redis'e gitmez", async () => {
    const r = sahte(async () => "PONG");
    await saglikDurumu(r, {}, 1_000);
    await saglikDurumu(r, {}, 5_000);
    expect(r.ping).toHaveBeenCalledTimes(1);
    await saglikDurumu(r, {}, 12_000);
    expect(r.ping).toHaveBeenCalledTimes(2);
  });
});
