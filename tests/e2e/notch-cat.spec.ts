import AxeBuilder from "@axe-core/playwright";
import { test, expect } from "@playwright/test";

// NotchCat のホームページ（Issue #168）。今は最初の画面（顔）だけで、アプリの一覧には未登録。
// 顔のアイランドは App-NotchCat が作ったデモ（public/apps/notch-cat/notchcat-demo.js）。
/** ページは OS の外観（prefers-color-scheme）に合わせる。サイトの保存テーマには従わない。 */
const WALL = { light: "rgb(230, 234, 240)", dark: "rgb(46, 51, 61)" } as const;
/** ページ側の動きを止める。色は実際の値のまま axe に判定させる。 */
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

test("NotchCat: the hero runs the island demo, shows the cat and links the Mac download", async ({ page, baseURL }) => {
  const errors: string[] = [];
  const outside: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("request", (request) => {
    if (!request.url().startsWith(baseURL!) && !request.url().startsWith("data:")) outside.push(request.url());
  });
  // Playwright のパソコンの設定は Windows を名乗るので、Mac として開く。
  await visitAs(page, MAC_UA, 0);

  // App-NotchCat のデモが自分の Shadow DOM に描き、外枠を飾り（aria-hidden）にする。
  const demo = page.locator(".nc-demo");
  await expect.poll(() => demo.evaluate((host) => host.shadowRoot?.childElementCount ?? 0)).toBeGreaterThan(0);
  expect(await demo.evaluate((host) => host.shadowRoot!.querySelector("[aria-hidden='true']") !== null)).toBe(true);
  // デモはページに触れる部分を Shadow DOM の中へ閉じ込める。サイトの <html> に印を付けると、
  // アイランドがノッチの形を取り違える（App-NotchCat e0b1fd6 の不具合）。
  const htmlAttributes = await page.evaluate(() => [...document.documentElement.attributes].map((attribute) => attribute.name));
  for (const name of ["data-notch", "data-dock", "data-motion", "style"]) expect(htmlAttributes, name).not.toContain(name);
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
  await expect(page.getByRole("link", { name: "AppLibrary", exact: true })).toHaveAttribute("href", "/apps/");
  await expect(page.locator("body")).toHaveCSS("background-color", WALL.light);

  await page.addStyleTag({ content: FREEZE });
  // デモは aria-hidden の飾り。axe は Shadow DOM の中の文字の背景をページの壁紙と取り違えるので、ページ側だけを判定する。
  const results = await new AxeBuilder({ page }).exclude(".nc-demo").analyze();
  expect(results.violations).toEqual([]);
  expect(errors).toEqual([]);
  expect(outside).toEqual([]);
});

test("NotchCat: the page follows the OS appearance, not the site's saved theme", async ({ page }) => {
  // OS がダークならダーク。ページ側の文字の色の対比も、その配色で確かめる。
  await page.emulateMedia({ colorScheme: "dark" });
  await visitAs(page, MAC_UA, 0);
  await expect(page.locator("body")).toHaveCSS("background-color", WALL.dark);
  await expect(page.getByRole("link", { name: "Mac 版をダウンロード", exact: true })).toHaveCSS("background-color", "rgb(238, 241, 245)");
  await page.addStyleTag({ content: FREEZE });
  const results = await new AxeBuilder({ page }).exclude(".nc-demo").withRules(["color-contrast"]).analyze();
  expect(results.violations).toEqual([]);

  // OS をライトに切り替えると、読み込み直さずにライトへ戻る。
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("body")).toHaveCSS("background-color", WALL.light);

  // サイトでダークを保存していても、OS がライトならライト。
  await page.evaluate(() => localStorage.setItem("applibrary_state", JSON.stringify({ theme: "dark", lang: "ja" })));
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator("body")).toHaveCSS("background-color", WALL.light);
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

/** 閲覧者の OS を装う。出し分けは並び順と目立たせ方だけで、Mac 版のリンクはどの OS でも残る。 */
async function visitAs(page: import("@playwright/test").Page, userAgent: string, touchPoints: number) {
  await page.addInitScript(([ua, touch]) => {
    Object.defineProperty(Navigator.prototype, "userAgent", { get: () => ua });
    Object.defineProperty(Navigator.prototype, "maxTouchPoints", { get: () => touch });
  }, [userAgent, touchPoints] as const);
  await page.goto("/apps/notch-cat/");
}

const MAC_UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15";
const MAC_DMG = "https://github.com/yuto1201/Release-NotchCat/releases/latest/download/NotchCat-macOS-universal.dmg";

test("NotchCat: a Mac visitor gets the Mac download first", async ({ page }) => {
  await visitAs(page, MAC_UA, 0);
  const get = page.locator(".nc-get");
  await expect(get).toHaveAttribute("data-os", "mac");
  await expect(get.locator(":scope > *").first()).toHaveText("Mac 版をダウンロード");
  await expect(get.getByRole("link", { name: "Mac 版をダウンロード" })).not.toHaveClass(/nc-download-quiet/u);
});

test("NotchCat: a Windows visitor sees Windows first, with the Mac download kept quiet", async ({ page }) => {
  await visitAs(page, "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0", 0);
  const get = page.locator(".nc-get");
  await expect(get).toHaveAttribute("data-os", "windows");
  await expect(get.locator(":scope > *").first()).toHaveText("Windows 版は近日公開です。");
  const mac = get.getByRole("link", { name: "Mac 版をダウンロード" });
  await expect(mac).toHaveClass(/nc-download-quiet/u);
  await expect(mac).toHaveAttribute("href", MAC_DMG);
});

test("NotchCat: a phone or an iPad is told it is an app for computers", async ({ page }) => {
  // iPad の Safari は Mac を名乗るので、タッチの点で見分ける。
  await visitAs(page, MAC_UA, 5);
  const get = page.locator(".nc-get");
  await expect(get).toHaveAttribute("data-os", "mobile");
  await expect(get.locator(":scope > *").first()).toHaveText("Mac と Windows のパソコンで使うアプリです。");
  await expect(get.getByRole("link", { name: "Mac 版をダウンロード" })).toHaveAttribute("href", MAC_DMG);
});

test("NotchCat: the written HTML offers the Mac download and the Windows plan before any script runs", async ({ request }) => {
  const html = await (await request.get("/apps/notch-cat/")).text();
  expect(html).toContain('data-os="unknown"');
  expect(html).toContain(MAC_DMG);
  expect(html).toContain("Windows 版は近日公開です。");
});
