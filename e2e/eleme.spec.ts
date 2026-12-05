import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures";

/** VS kartları: fotoğraflı ya da emojili düzenden bağımsız, data-secenek ile işaretli iki buton. */
function cards(page: Page) {
  return page.locator("main button[data-secenek]");
}

test("eleme turnuvası oynanır, geri alma çalışır, sonuç yolu gösterilir", async ({ page, consoleErrors }) => {
  void consoleErrors;
  await page.goto("/eleme/gelecekteki-evini-sec");
  await expect(page.getByRole("heading", { level: 1, name: "Gelecekteki Evini Seç" })).toBeVisible();
  await page.getByRole("button", { name: "Turnuvayı başlat" }).click();

  await expect(page.getByText("Son 16", { exact: true })).toBeVisible();
  await expect(page.getByText("1/8", { exact: true })).toBeVisible();
  await cards(page).first().click();
  await expect(page.getByText("2/8", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Son seçimi geri al" }).click();
  await expect(page.getByText("1/8", { exact: true })).toBeVisible();

  // Seçimden sonra 380 ms'lik animasyon var; bu sırada gelen tıklamalar bilerek yok sayılır.
  // Bu yüzden her seçimden sonra eşleşmeyi duyuran canlı bölgenin değişmesini bekle.
  const live = page.locator('main p.sr-only[aria-live="polite"]');
  for (let i = 0; i < 15; i++) {
    await expect(cards(page)).toHaveCount(2);
    const before = await live.innerText();
    await cards(page)
      .nth(i % 2)
      .click();
    if (i < 14) await expect(live).not.toHaveText(before);
  }

  await expect(page).toHaveURL(
    /\/eleme\/gelecekteki-evini-sec\/sonuc\/[a-z0-9-]+\?f=[a-z0-9-]+&y=[a-z0-9-]+%2C[a-z0-9-]+$/,
    {
      // Son seçimden sonra sonuç sayfasına geçiş yük altında birkaç saniye sürebilir
      timeout: 15_000,
    },
  );
  await expect(page.getByText("Şampiyona giden yol")).toBeVisible();
  await expect(page.getByText("Şampiyon", { exact: true })).toBeVisible();
  await expect(page.getByText("Finalist", { exact: true })).toBeVisible();
  await expect(page.getByText("Yarı final", { exact: true })).toHaveCount(2);
});

test("oyun hunisi: turnuvayı başlatmak anonim olarak bildirilir", async ({ page, consoleErrors }) => {
  void consoleErrors;
  const olaylar: { tur?: string; slug?: string; olay?: string }[] = [];
  await page.route("**/api/istatistik/oyun", async (route) => {
    olaylar.push(JSON.parse(route.request().postData() ?? "{}"));
    await route.fulfill({ status: 200, contentType: "application/json", body: '{"ok":true}' });
  });
  await page.goto("/eleme/turk-mutfaginin-sampiyonu");
  await page.getByRole("button", { name: "Turnuvayı başlat" }).click();
  await expect(cards(page)).toHaveCount(2);
  await expect.poll(() => olaylar).toEqual([{ tur: "eleme", slug: "turk-mutfaginin-sampiyonu", olay: "basla" }]);
});

test("eleme sonuç sayfası doğrudan açılınca oynamaya davet eder", async ({ page, consoleErrors }) => {
  void consoleErrors;
  await page.goto("/eleme/turk-mutfaginin-sampiyonu/sonuc/manti");
  await expect(page.getByRole("heading", { level: 1, name: "Mantı" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Turnuvayı oyna" })).toBeVisible();
});
