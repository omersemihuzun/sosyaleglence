import { afterEach, describe, expect, it, vi } from "vitest";
import { hataKaydet, hataOzeti } from "./gunluk";

afterEach(() => vi.restoreAllMocks());

describe("hataOzeti", () => {
  it("Upstash mesajındaki komutu (anahtar + değerler) atar", () => {
    const err = new Error(
      'ERR max requests limit exceeded, command was: [["evalsha","abc",["rl:yaz:203.0.113.9"]],["set","c:0123456789abcdef",{"a":{"name":"Ayşe"}}]]',
    );
    err.name = "UpstashError";
    expect(hataOzeti(err)).toEqual({ hata: "UpstashError", mesaj: "ERR max requests limit exceeded" });
  });

  it("IPv4, IPv6 ve uzun kodları maskeler, mesajı kısaltır", () => {
    const { mesaj } = hataOzeti(
      new Error("fetch failed 203.0.113.9 2001:db8::1 kod 0123456789abcdef " + "x".repeat(500)),
    );
    expect(mesaj).not.toMatch(/203\.0\.113\.9|2001:db8|0123456789abcdef/);
    expect(mesaj).toContain("[ip]");
    expect(mesaj).toContain("[kod]");
    expect(mesaj.length).toBeLessThanOrEqual(160);
  });

  it("e-posta adreslerini maskeler", () => {
    const { mesaj } = hataOzeti(new Error('Invalid `to` field: "Ayse.Yilmaz+b@ornek.com.tr", <ali@x.co>'));
    expect(mesaj).not.toMatch(/ornek|ali@|ayse/i);
    expect(mesaj.match(/\[eposta\]/g)).toHaveLength(2);
  });

  it("Error olmayan değerleri de güvenle özetler", () => {
    expect(hataOzeti("metin")).toEqual({ hata: "string", mesaj: "metin" });
    expect(hataOzeti({ gizli: "x" })).toEqual({ hata: "object", mesaj: "" });
  });
});

describe("hataKaydet", () => {
  it("tek satır JSON yazar, kişisel veri içermez", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const err = new DOMException("The operation was aborted due to timeout", "TimeoutError");
    hataKaydet("api/anket", err, { ad: "yaz" });
    expect(spy).toHaveBeenCalledTimes(1);
    const satir = JSON.parse(spy.mock.calls[0][0] as string);
    expect(satir).toEqual({
      seviye: "hata",
      olay: "api/anket",
      ad: "yaz",
      hata: "TimeoutError",
      mesaj: "The operation was aborted due to timeout",
    });
  });
});
