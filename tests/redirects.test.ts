import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { apps } from "@/data/registry";
import { hasOwnPage } from "@/lib/app-href";
import keptUrls from "../config/kept-urls.json" with { type: "json" };

/** Cloudflare Pages の `_redirects`。`#` で始まる行は注釈。 */
function readRules() {
  return readFileSync("public/_redirects", "utf8")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => line.split(/\s+/u));
}

/**
 * Pages の転送の元が、そのパスを受けるか。`*` は残りすべて、`:name` は次の `/` まで。
 * 末尾の `/` は有無を問わず、重なりを広めに見る。
 */
function covers(source: string, pathname: string) {
  const body = source
    .replace(/\/$/u, "")
    .split(/(\*|:[A-Za-z]\w*)/u)
    .map((part) => (part === "*" ? ".*" : part.startsWith(":") ? "[^/]+" : part.replace(/[.+?^${}()|[\]\\]/gu, "\\$&")))
    .join("");
  return new RegExp(`^${body}/?$`, "u").test(pathname);
}

function publicFiles(directory = "public"): string[] {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? publicFiles(file) : [`/${path.relative("public", file).split(path.sep).join("/")}`];
  });
}

describe("転送（public/_redirects）", () => {
  it("NotchCat の古い URL を、自分のサイトへ 301 で送る", () => {
    expect(readRules()).toEqual([
      ["/apps/notch-cat", "https://notchcat.yutodev.com/", "301"],
      ["/apps/notch-cat/", "https://notchcat.yutodev.com/", "301"],
    ]);
  });

  it("重なりの判定は、`*`・`:name`・末尾の `/` の有無を扱う", () => {
    expect(covers("/apps/:slug/", "/apps/caflog/")).toBe(true);
    expect(covers("/apps/*/privacy/", "/apps/caflog/privacy/")).toBe(true);
    expect(covers("/apps/caflog", "/apps/caflog/")).toBe(true);
    expect(covers("/apps/notch-cat/*", "/apps/notch-cat/icon.png")).toBe(true);
    expect(covers("/apps/notch-cat/", "/apps/notch-cat/icon.png")).toBe(false);
    expect(covers("/apps/notch-cat/", "/apps/notch-catalog/")).toBe(false);
  });

  it("一度公開した URL、アプリのページ、公開ファイルを転送の元にしない（Pages は転送を先に行う）", () => {
    const pages = [...keptUrls.paths, ...apps.filter(hasOwnPage).map((app) => `/apps/${app.slug}/`), ...publicFiles()];
    for (const [source] of readRules()) {
      expect(pages.filter((pathname) => covers(source!, pathname)), source).toEqual([]);
    }
  });
});
