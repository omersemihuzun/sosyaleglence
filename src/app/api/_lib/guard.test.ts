import { describe, expect, it } from "vitest";
import { MAX_QUERY_LENGTH, badRequest, rejectLongQuery } from "./guard";

describe("rejectLongQuery", () => {
  it("normal sorguya izin verir", () => {
    expect(rejectLongQuery(new Request("https://x.test/api/kart/a/b?s=10-20-30-40"))).toBeNull();
    expect(rejectLongQuery(new Request("https://x.test/api/kart/a/b"))).toBeNull();
  });

  it("çok uzun sorguyu 414 ile reddeder", () => {
    const res = rejectLongQuery(new Request(`https://x.test/api/kart/a/b?s=${"9".repeat(MAX_QUERY_LENGTH)}`));
    expect(res?.status).toBe(414);
  });
});

describe("badRequest", () => {
  it("400 döner ve kısa süre önbellekte tutulur", async () => {
    const res = badRequest("gun geçersiz");
    expect(res.status).toBe(400);
    expect(res.headers.get("Cache-Control")).toBe("public, s-maxage=300");
    expect(await res.text()).toBe("gun geçersiz");
  });
});
