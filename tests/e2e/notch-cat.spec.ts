import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";

// NotchCat のホームページ（Issue #168）。今は最初の画面（顔）だけで、アプリの一覧には未登録。
const WALL = "rgb(230, 234, 240)";
/** アイランドが開く動きだけ止める。色は実際の値のまま axe に判定させる。 */
const FREEZE = "html *, html *::before, html *::after { animation: none !important; transition: none !important; }";

test("NotchCat: the page answers 200 with its own metadata and is not in the app list yet", async ({ request }) => {
  const response = await request.get("/apps/notch-cat/", { maxRedirects: 0 });
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain("<title>NotchCat — AppLibrary</title>");
  expect(html).toContain('<meta property="og:url" content="https://yutodev.com/apps/notch-cat/"/>');
  const list = await (await request.get("/apps/")).text();
  expect(list).not.toContain("/apps/notch-cat/");
});

test("NotchCat: the hero shows the cat, the island example and that downloads are not ready", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/apps/notch-cat/");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("NotchCatAI エージェントの様子を、画面のてっぺんに。");
  await expect(page.locator(".nc-icon")).toHaveJSProperty("complete", true);
  expect(await page.locator(".nc-icon").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(512);
  await expect(page.locator(".nc-island")).toHaveAttribute("aria-hidden", "true");
  await expect(page.locator(".nc-caption")).toHaveText("アイランドの表示例です。");
  await expect(page.getByRole("list", { name: "対応環境と状態" }).getByRole("listitem")).toHaveText([
    "macOS 12 以降",
    "Windows",
    "無料",
    "β テスト中（0.9）",
  ]);
  await expect(page.locator(".nc-soon")).toHaveText("ダウンロードは準備中です。");
  await expect(page.getByRole("link", { name: "AppLibrary", exact: true })).toHaveAttribute("href", "/apps/");
  await expect(page.locator("body")).toHaveCSS("background-color", WALL);

  await page.addStyleTag({ content: FREEZE });
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
  expect(errors).toEqual([]);
});

test("NotchCat: the page keeps its own light palette when the saved theme is dark", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("applibrary_state", JSON.stringify({ theme: "dark", lang: "ja" })));
  await page.goto("/apps/notch-cat/");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("body")).toHaveCSS("background-color", WALL);
});

for (const width of [320, 393, 768, 1280]) {
  test(`NotchCat: nothing scrolls sideways at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/apps/notch-cat/");
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
}
