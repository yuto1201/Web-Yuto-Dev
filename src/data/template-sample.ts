import { appSchema, type App } from "./schema";
import type { AppLinks } from "@/lib/app-links";
import type { FrameOther } from "@/components/AppFrameClient";

/**
 * テンプレートのサイト（/template/、site-template ブランチだけ。Issue #180）の架空のアプリ。
 * registry には入れない。実在のアプリの事実・法務の文面は書かない。
 * 新しいアプリを作るときは、ここを写して registry の 1 件にする。
 */
export const templateApp: App = appSchema.parse({
  slug: "template-sample",
  name: "サンプルアプリ（架空）",
  tagline: "これはテンプレート用の架空のアプリです。",
  stickerNote: "架空のアプリ",

  platforms: ["iOS", "macOS"],
  status: "beta",
  releaseDate: null,
  year: 2026,

  icon: "icon.svg",
  iconGlyph: "S",
  color: "#e5e7eb",
  accent: "#5b6472",

  category: "サンプル",
  description:
    "テンプレートのサイトで共通の部品を確かめるための架空のアプリです。実在しません。ここに 2〜3 文でアプリの紹介を書きます。",
  features: [
    { icon: "1", title: "機能の見出し（1）", description: "ここに機能の説明を 1〜2 文で書きます。架空の説明です。" },
    { icon: "2", title: "機能の見出し（2）", description: "見出しは短く、説明はできることを具体的に書きます。架空の説明です。" },
    { icon: "3", title: "機能の見出し（3）", description: "registry の features の順に、罫線の格子で並びます。架空の説明です。" },
    { icon: "4", title: "機能の見出し（4）", description: "件数が奇数でも偶数でも崩れないことを確かめます。架空の説明です。" },
  ],
  price: "無料（架空）",
  version: "0.1（架空）",

  screenshots: [
    { file: "1.svg", alt: "架空のアプリの 1 枚目の画面。灰色の見本の図" },
    { file: "2.svg", alt: "架空のアプリの 2 枚目の画面。灰色の見本の図" },
    { file: "3.svg", alt: "架空のアプリの 3 枚目の画面。灰色の見本の図" },
  ],

  appStoreUrl: null,
  siteUrl: null,
});

export const templateBase = "/template/app";

/** 本物は appLinks(app) が registry から決める。テンプレートでは /template/ の中を指す。 */
export const templateLinks: AppLinks = {
  support: `${templateBase}/support/`,
  privacy: `${templateBase}/privacy/`,
  terms: `${templateBase}/terms/`,
  store: null,
};

/** 「ほかのアプリ」の見本。どれもテンプレート自身を指す架空のカード。 */
export const templateOthers: FrameOther[] = [
  { slug: "template-sample", name: "架空のアプリ A", tagline: "ほかのアプリのカードの見本です。", accent: "#4f7a5a", icon: "icon.svg" },
  { slug: "template-sample", name: "架空のアプリ B", tagline: "名前と一行の紹介が並びます。", accent: "#8a5a7a", icon: "icon.svg" },
];

const sampleNote = `<p class="legal-language">これはテンプレートのサイト用の<strong>架空のサンプル</strong>です。実在のアプリの文書ではありません。</p>`;

/** 法務・サポートの見本。本物の文面ではない。見出しの階層（h1 > h2 > h3）と本文の組みを確かめるためのもの。 */
export const templateDocuments = {
  privacy: {
    title: "プライバシーポリシー",
    html: `
  <h1>サンプルアプリ（架空） プライバシーポリシー</h1>
  <p class="meta">最終更新日: 2026年1月1日（架空）</p>
  ${sampleNote}
  <h2>1. 扱う情報</h2>
  <p>ここに、アプリが扱う情報と保存する場所を書きます。</p>
  <h3>1.1 端末の中に保存するもの</h3>
  <p>条項の見出しは h3 です。本文より小さくしません。</p>
  <h2>2. 第三者への送信</h2>
  <ul><li>送信先と目的を箇条書きにします。</li><li>無ければ「送信しません」と書きます。</li></ul>
  <h2>3. お問い合わせ</h2>
  <p>ここに問い合わせ先を書きます。</p>`,
  },
  terms: {
    title: "利用規約",
    html: `
  <h1>サンプルアプリ（架空） 利用規約</h1>
  <p class="meta">最終更新日: 2026年1月1日（架空）</p>
  ${sampleNote}
  <h2>第1条 適用</h2>
  <p>ここに条文を書きます。</p>
  <h2>第2条 禁止事項</h2>
  <ol><li>番号付きの箇条書きの見本です。</li><li>二つ目の項目です。</li></ol>`,
  },
  support: {
    title: "サポート",
    html: `
  <h1>サンプルアプリ（架空） サポート</h1>
  ${sampleNote}
  <h2>お問い合わせ</h2>
  <p>ここに問い合わせの方法を書きます。</p>
  <h2>よくある質問</h2>
  <h3>質問の見本ですか？</h3>
  <p>はい。回答の見本です。</p>`,
  },
} as const;

export type TemplateDoc = keyof typeof templateDocuments;
