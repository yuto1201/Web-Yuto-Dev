import type { App } from "@/data/schema";

// クライアントのシールと一覧からも読む。法務の本文の registry を巻き込まないよう、app-links とは分ける。

/** yutodev.com に個別ページ（と法務）を作るアプリか。自分のサイトを持つアプリは作らない。 */
export function hasOwnPage(app: Pick<App, "homeUrl">): boolean {
  return app.homeUrl === null;
}

/** 一覧の行・シール・ほかのアプリのカードの行き先。 */
export function appHref(app: Pick<App, "slug" | "homeUrl">): string {
  return app.homeUrl ?? `/apps/${app.slug}/`;
}
