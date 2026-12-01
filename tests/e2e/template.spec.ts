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
  for (const path of [
    "/template/", "/template/app/", "/template/app/privacy/", "/template/app/terms/", "/template/app/support/",
    "/template/states/", "/template/states/frame/store/", "/template/states/frame/light/",
    "/template/dedicated/",
  ]) {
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
  for (const path of ["/template/", "/template/app/", "/template/app/support/", "/template/states/", "/template/states/frame/store/", "/template/dedicated/"]) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test("部品の状態：状態ラベル、シールの印、ギャラリーの枚数", async ({ page }) => {
  await page.goto("/template/states/");
  const stamps = { alpha: "α", beta: "β", release: null, archived: null } as const;
  for (const [status, stamp] of Object.entries(stamps)) {
    const item = page.locator(`[data-status="${status}"]`);
    await expect(item.locator(".hero-status")).toHaveCount(status === "release" ? 0 : 1);
    await expect(item.locator(".specimen-slot")).toHaveCount(1);
    // 印は文字ではなく data-mark を CSS で描く。
    const marks = item.locator(".sticker-stamp");
    if (stamp) await expect(marks.first()).toHaveAttribute("data-mark", stamp);
    else await expect(marks).toHaveCount(0);
  }
  await expect(page.locator('[data-shots="0"] .shot-gallery')).toHaveCount(0);
  await expect(page.locator('[data-shots="1"] .shot-gallery img')).toHaveCount(1);
  await expect(page.locator('[data-shots="1"] .shot-step')).toHaveCount(0);
  await expect(page.locator('[data-shots="3"] .shot-thumb')).toHaveCount(3);
  await expectNoAxeIssues(page);
});

test("枠の出し分け：App Store で公開中、明るい枠", async ({ page }) => {
  await page.goto("/template/states/frame/store/");
  const about = page.locator(".app-frame-about");
  await expect(about.locator(".app-frame-store")).toHaveAttribute("href", "https://example.com/");
  await expect(about.locator("dd", { hasText: "1.0（架空）" })).toBeVisible();
  await expect(about.getByRole("link", { name: /利用規約/u })).toHaveCount(0);
  await expect(about.getByRole("link", { name: /サポート/u })).toHaveAttribute("href", "/apps/#contact");
  await expectNoAxeIssues(page);

  await page.addInitScript(() => localStorage.setItem("applibrary_state", JSON.stringify({ theme: "dark" })));
  await page.goto("/template/states/frame/light/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator(".app-frame")).toHaveAttribute("data-frame-light", "");
  await expect(page.locator(".app-frame-strip")).toHaveCSS("background-color", "rgb(220, 238, 255)");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(255, 255, 255)");
  await expectNoAxeIssues(page);
});

test("専用ページの書き始め：registry の中身、ページ内リンク、保存した dark でも明るい専用配色", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("applibrary_state", JSON.stringify({ theme: "dark" })));
  await page.goto("/template/dedicated/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

  const site = page.locator(".tpl-site");
  await expect(site).toHaveAttribute("lang", "ja");
  await expect(page.locator("body")).toHaveCSS("background-color", "rgb(247, 246, 242)");
  await expect(site).toHaveCSS("color", "rgb(29, 34, 48)");
  await expect(page.locator(".app-frame")).toHaveAttribute("data-frame-light", "");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("サンプルアプリ（架空）");
  await expect(site.locator(".tpl-features li")).toHaveCount(4);
  await expect(site.locator(".shot-thumb")).toHaveCount(3);
  // スクロールすると固定のヘッダーがヒーローに重なり axe が背景を判定できないので、先頭で測る。
  await expectNoAxeIssues(page);

  await site.locator(".tpl-actions a", { hasText: "できること" }).click();
  await expect(page).toHaveURL(/#features$/u);

  const question = site.locator(".tpl-questions details").first();
  await question.locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(question).toHaveAttribute("open", "");
});
