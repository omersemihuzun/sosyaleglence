import { answerAll, expect, test } from "./fixtures";

test("ana sayfadaki canlı soru testi 2. sorudan başlatır", async ({ page, consoleErrors }) => {
  void consoleErrors;
  await page.goto("/");
  // Canlı soru kartındaki 3. şık (orijinal sıra, index 2); şık metnine bağlı kalmasın
  const live = page.locator("main .sticker ul.grid > li button").nth(2);
  await live.click();
  await expect(page).toHaveURL(/\/testler\/kiskanclik-testi\?ilk=2$/);
  await expect(page.getByRole("progressbar", { name: "İlerleme" })).toHaveAttribute("aria-valuenow", "2");
});

test("bir test baştan sona çözülür ve sonuç sayfası doğru çalışır", async ({ page, request, consoleErrors }) => {
  void consoleErrors;
  await page.goto("/testler/red-flag-testi");
  await page.getByRole("button", { name: "Teste başla" }).click();
  await answerAll(page, 1, 15);

  // Son cevaptan sonra sonuç sayfasına geçiş ve içeriğin yüklenmesi yük altında birkaç saniye sürebilir
  await expect(page).toHaveURL(/\/testler\/red-flag-testi\/sonuc\/[a-z-]+\?s=\d+-\d+-\d+-\d+$/, { timeout: 15_000 });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible({ timeout: 15_000 });
  // 4 boyut çubuğu + headline
  for (const label of ["Manipülasyon", "Öfke patlaması", "Duygusal mesafe", "Drama"]) {
    await expect(page.getByText(label, { exact: true }).first()).toBeVisible();
  }
  await expect(page.getByRole("button", { name: "Story kartını paylaş" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Tüm sonuçların" })).toHaveAttribute("href", "/sonuclarim");
  // Sonuç tarihiyle birlikte tarayıcıya kaydedildi
  const kayit = await page.evaluate(() => JSON.parse(localStorage.getItem("sonuc:red-flag-testi") ?? "{}"));
  expect(typeof kayit.at).toBe("number");
  await expect(page.getByRole("link", { name: /WhatsApp/ }).first()).toHaveAttribute("href", /^https:\/\/wa\.me\//);

  // Story görseli üretilebiliyor
  const url = new URL(page.url());
  const resultId = url.pathname.split("/").pop();
  const card = await request.get(`/api/kart/red-flag-testi/${resultId}?${url.searchParams.toString()}`);
  expect(card.status()).toBe(200);
  expect(card.headers()["content-type"]).toContain("image/png");
});

test("önceki soruya dönülebilir", async ({ page, consoleErrors }) => {
  void consoleErrors;
  await page.goto("/testler/sevgi-dili-testi");
  await page.getByRole("button", { name: "Teste başla" }).click();
  await answerAll(page, 1, 2);
  await page.getByRole("button", { name: "Önceki soruya dön" }).click();
  await expect(page.getByRole("progressbar", { name: "İlerleme" })).toHaveAttribute("aria-valuenow", "2");
});

test("bağlantıyla gelen ziyaretçiye testi çöz daveti gösterilir", async ({ page, consoleErrors }) => {
  void consoleErrors;
  await page.goto("/testler/kiskanclik-testi/sonuc/radar");
  await expect(page.getByRole("link", { name: "Testi çöz" })).toHaveAttribute("href", "/testler/kiskanclik-testi");
});

test("test hunisi: başlatma ve bitiş anonim olarak bildirilir, cevaplar soru sayısı kadar", async ({
  page,
  consoleErrors,
}) => {
  void consoleErrors;
  const olaylar: { olay: string; cevaplar?: number[]; sure?: number }[] = [];
  await page.route("**/api/istatistik/huni", async (route) => {
    olaylar.push(JSON.parse(route.request().postData() ?? "{}"));
    await route.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' });
  });
  await page.goto("/testler/sevgi-dili-testi");
  await page.getByRole("button", { name: "Teste başla" }).click();
  const total = Number(await page.getByRole("progressbar", { name: "İlerleme" }).getAttribute("aria-valuemax"));
  expect(total).toBeGreaterThanOrEqual(10);
  await answerAll(page, 1, total);
  await expect(page).toHaveURL(/\/sonuc\//, { timeout: 15_000 });
  await expect.poll(() => olaylar.map((o) => o.olay)).toEqual(["basla", "bitir"]);
  const bitir = olaylar[1];
  expect(bitir.cevaplar).toHaveLength(total);
  expect(bitir.sure).toBeGreaterThan(0);
});

test("sonuçlarım: kayıtlı sonuçlar en yeni önce listelenir, öneriler gelir, temizlenebilir", async ({
  page,
  consoleErrors,
}) => {
  void consoleErrors;
  await page.goto("/gizlilik");
  await page.evaluate(() => {
    localStorage.setItem(
      "sonuc:kiskanclik-testi",
      JSON.stringify({ result: "atesli-koruyucu", s: "82-10-38-6", at: Date.now() }),
    );
    // Tarih eklenmeden önceki biçim: yine listelenmeli
    localStorage.setItem("sonuc:sevgi-dili-testi", JSON.stringify({ result: "soz", s: "10-20-30-40-50" }));
    localStorage.setItem("sonuc:olmayan-test", JSON.stringify({ result: "x" }));
  });
  await page.goto("/sonuclarim");
  await expect(page.getByRole("heading", { level: 1, name: "Sonuçlarım" })).toBeVisible();
  const kayitlar = page.locator("a[data-sonuc-kaydi]");
  await expect(kayitlar).toHaveCount(2);
  await expect(kayitlar.first()).toHaveAttribute(
    "href",
    "/testler/kiskanclik-testi/sonuc/atesli-koruyucu?s=82-10-38-6",
  );
  await expect(kayitlar.first()).toContainText("Ateşli Koruyucu");
  await expect(kayitlar.nth(1)).toHaveAttribute("href", /^\/testler\/sevgi-dili-testi\/sonuc\/soz/);

  const oneriler = page.locator("a[data-oneri]");
  await expect(oneriler).toHaveCount(3);
  for (const href of await oneriler.evaluateAll((els) => els.map((e) => e.getAttribute("href")))) {
    expect(href).not.toMatch(/kiskanclik-testi|sevgi-dili-testi/);
  }

  await page.getByRole("button", { name: "Hepsini temizle" }).click();
  await page.getByRole("button", { name: "Evet, sil" }).click();
  await expect(page.locator("[data-bos]")).toBeVisible();
  await expect(kayitlar).toHaveCount(0);
  expect(await page.evaluate(() => localStorage.getItem("sonuc:kiskanclik-testi"))).toBeNull();
});
