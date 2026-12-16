import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { apps } from "@/data/registry";
import keptUrls from "../config/kept-urls.json" with { type: "json" };

/** Cloudflare Pages の `_redirects`。`#` で始まる行は注釈。 */
function readRules() {
  return readFileSync("public/_redirects", "utf8")
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith("#"))
    .map((line) => line.split(/\s+/u));
}

/** `*` は残りをすべて受ける。それ以外は完全一致。 */
function covers(source: string, pathname: string) {
  return source.endsWith("*") ? pathname.startsWith(source.slice(0, -1)) : pathname === source;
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

  it("一度公開した URL、アプリのページ、公開ファイルを転送の元にしない（Pages は転送を先に行う）", () => {
    const pages = [...keptUrls.paths, ...apps.map((app) => `/apps/${app.slug}/`), ...publicFiles()];
    for (const [source] of readRules()) {
      expect(pages.filter((pathname) => covers(source!, pathname)), source).toEqual([]);
    }
  });
});
