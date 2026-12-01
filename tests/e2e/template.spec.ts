import AxeBuilder from "@axe-core/playwright";
import { test, expect, type Page } from "@playwright/test";

// テンプレートのサイト（site-template ブランチだけ、Issue #180）。架空のアプリで共通部品が動くことを確かめる。
const FREEZE = "html *, html *::before, html *::after { animation: none !important; transition: none !important; }";

async function expectNoAxeIssues(page: Page) {
  await page.addStyleTag({ content: FREEZE });
  const results = await new AxeBuilder({ page }).withRules(["color-contrast", "link-name", "button-name"]).analyze();
  expect(results.violations).toEqual([]);
  expect(results.incomplete.filter(({ id }) => id === "color-contrast")).toEqual([]);
}

test("テンプレートの全ページが noindex で、sitemap に載らない", async ({ page, request }) => {
  for (const path of ["/template/", "/template/app/", "/template/app/privacy/", "/template/app/terms/", "/template/app/support/"]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.locator('meta[name="robots"]'), path).toHaveAttribute("content", /noindex/u);
  }
  expect(await (await request.get("/sitemap.xml")).text()).not.toContain("/template/");
});

test("架空のアプリのページが共通の枠・機能・ギャラリーを持つ", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/template/app/");

  await expect(page.locator(".app-frame-back")).toHaveAttribute("href", "/apps/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("サンプルアプリ（架空）");
  await expect(page.locator(".hero-status")).toBeVisible();
  await expect(page.locator(".feature-row")).toHaveCount(4);

  const featured = page.locator(".shot-gallery img").first();
  await expect(featured).toHaveAttribute("src", "/apps/template-sample/screenshots/1.svg");
  await expect.poll(() => featured.evaluate((img: HTMLImageElement) => img.complete && img.naturalWidth > 0)).toBe(true);
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(featured).toHaveAttribute("src", "/apps/template-sample/screenshots/2.svg");

  const about = page.locator(".app-frame-about");
  await expect(about.getByRole("link", { name: /プライバシー|Privacy/u })).toHaveAttribute("href", "/template/app/privacy/");
  await expect(about.getByRole("link", { name: /利用規約|Terms/u })).toHaveAttribute("href", "/template/app/terms/");
  await expect(about.getByRole("link", { name: /サポート|Support/u })).toHaveAttribute("href", "/template/app/support/");
  await expect(page.locator(".app-frame-card")).toHaveCount(2);

  await expectNoAxeIssues(page);
  expect(errors).toEqual([]);
});

test("法務の見本は架空と明記し、見出しの階層を保つ", async ({ page }) => {
  await page.goto("/template/app/privacy/");
  await expect(page.locator(".privacy-page")).toContainText("架空のサンプル");
  await expect(page.locator(".privacy-page h1")).toHaveCount(1);
  await expect(page.locator(".privacy-page h3").first()).toBeVisible();
  for (const name of ["サンプルアプリ（架空）", "利用規約", "サポート"]) {
    await expect(page.locator(".page-footer").getByRole("link", { name, exact: true })).toBeVisible();
  }

  await page.locator(".page-footer").getByRole("link", { name: "利用規約" }).click();
  await expect(page).toHaveURL(/\/template\/app\/terms\/$/u);
  await page.getByRole("link", { name: "← サンプルアプリ（架空）" }).click();
  await expect(page).toHaveURL(/\/template\/app\/$/u);
  await expect(page.locator(".feature-row")).toHaveCount(4);
});

test("320px で横にはみ出さない", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const path of ["/template/", "/template/app/", "/template/app/support/"]) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});
