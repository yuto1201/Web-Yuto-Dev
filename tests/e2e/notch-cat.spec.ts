import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";
import { getApp } from "../../src/data/registry";

// NotchCat のホームページ（Issue #168）。registry に登録し、共通の枠（AppFrame）の中に専用のページを置く。
// 顔のアイランドは App-NotchCat が作ったデモ（public/apps/notch-cat/notchcat-demo.js）。
const WALL = "rgb(230, 234, 240)";
/** ページ側の動きを止める。色は実際の値のまま axe に判定させる。 */
const FREEZE = "html *, html *::before, html *::after { animation: none !important; transition: none !important; }";

test("NotchCat: the page answers 200 with its own metadata and is in the app list", async ({ request }) => {
  const response = await request.get("/apps/notch-cat/", { maxRedirects: 0 });
  expect(response.status()).toBe(200);
  const html = await response.text();
  expect(html).toContain("<title>NotchCat — AppLibrary</title>");
  expect(html).toContain('<meta property="og:url" content="https://yutodev.com/apps/notch-cat/"/>');
  const list = await (await request.get("/apps/")).text();
  expect(list).toContain("/apps/notch-cat/");
});

test("NotchCat: the hero runs the island demo, shows the cat and links the Mac download", async ({ page, baseURL }) => {
  const errors: string[] = [];
  const outside: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => {
    if (!request.url().startsWith(baseURL!) && !request.url().startsWith("data:")) outside.push(request.url());
  });
  await page.goto("/apps/notch-cat/");

  // App-NotchCat のデモが自分の Shadow DOM に描き、外枠を飾り（aria-hidden）にする。
  const demo = page.locator(".nc-demo");
  await expect.poll(() => demo.evaluate((host) => host.shadowRoot?.childElementCount ?? 0)).toBeGreaterThan(0);
  expect(await demo.evaluate((host) => host.shadowRoot!.querySelector("[aria-hidden='true']") !== null)).toBe(true);
  await expect(page.locator(".nc-caption")).toHaveText("アプリのアイランドを、架空のセッションで動かしています。拒否や許可を押しても、何も起きません。");

  await expect(page.getByRole("heading", { level: 1 })).toHaveText("NotchCatAI エージェントの様子を、画面のてっぺんに。");
  await expect(page.locator(".nc-icon")).toHaveJSProperty("complete", true);
  expect(await page.locator(".nc-icon").evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(512);
  await expect(page.getByRole("list", { name: "対応環境と状態" }).getByRole("listitem")).toHaveText([
    "macOS 12 以降",
    "Windows",
    "無料",
    "β テスト中（0.9）",
  ]);
  const download = page.getByRole("link", { name: "Mac 版をダウンロード", exact: true });
  await expect(download).toHaveAttribute("href", "https://github.com/yuto1201/Release-NotchCat/releases/latest/download/NotchCat-macOS-universal.dmg");
  await expect(page.locator(".nc-get-note")).toContainText("Windows 版は近日公開です。");
  // 「無料で使えるが、すべての権利を留保」なので、オープンソースとは書かない。
  await expect(page.locator(".notchcat-site")).not.toContainText(/MIT|オープンソース/u);
  const marks = page.getByRole("region", { name: "商標について" });
  await expect(marks).toContainText("Grok とそのロゴは SpaceXSI の");
  await expect(marks).toContainText("これらの企業とは提携しておらず、承認や後援も受けていません。");
  await expect(page.locator('.app-frame-strip a[href="/apps/"]')).toHaveText("← AppLibrary");
  // 機能は registry のとおりに並ぶ。
  const features = page.getByRole("region", { name: "できること" }).getByRole("listitem");
  await expect(features.getByRole("heading", { level: 3 })).toHaveText(getApp("notch-cat")!.features.map((feature) => feature.title));
  await expect(page.locator("body")).toHaveCSS("background-color", WALL);

  await page.addStyleTag({ content: FREEZE });
  // デモは aria-hidden の飾り。axe は Shadow DOM の中の文字の背景をページの壁紙と取り違えるので、ページ側だけを判定する。
  // 共通の枠（帯・このアプリについて）は全アプリ共通で site.spec が確かめるので、NotchCat の本文だけを全規則で見る。
  const results = await new AxeBuilder({ page }).include(".notchcat-site").exclude(".nc-demo").analyze();
  expect(results.violations).toEqual([]);
  expect(errors).toEqual([]);
  expect(outside).toEqual([]);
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
    const demo = page.locator(".nc-demo");
    await expect.poll(() => demo.evaluate((host) => host.shadowRoot?.childElementCount ?? 0)).toBeGreaterThan(0);
    const box = await demo.boundingBox();
    // デモは入れ物の幅いっぱいで、840px 以上なら高さ 392px、それより狭いと同じ比で縮む。
    expect(Math.round(box!.height)).toBe(Math.round(Math.min(392, (box!.width * 392) / 840)));
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true);
  });
}

test("NotchCat: the keyboard never lands inside the demo", async ({ page }) => {
  await page.goto("/apps/notch-cat/");
  const demo = page.locator(".nc-demo");
  await expect.poll(() => demo.evaluate((host) => host.shadowRoot?.childElementCount ?? 0)).toBeGreaterThan(0);
  for (let step = 0; step < 4; step += 1) {
    await page.keyboard.press("Tab");
    expect(await demo.evaluate((host) => host.shadowRoot!.activeElement === null)).toBe(true);
  }
});
