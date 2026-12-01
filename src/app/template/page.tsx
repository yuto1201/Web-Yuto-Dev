import type { Metadata } from "next";
import Link from "next/link";
import "@/styles/app-page.css";

export const metadata: Metadata = { title: "テンプレート — AppLibrary" };

const pages = [
  { href: "/template/app/", title: "アプリのページ", note: "共通の枠（AppFrame）に、専用ページを持たないアプリの既定の詳細（Hero・機能・スクリーンショット）を入れた見本。" },
  { href: "/template/app/privacy/", title: "プライバシーポリシー", note: "法務ページの形。先頭の帯、← 戻る、本文、フッター。" },
  { href: "/template/app/terms/", title: "利用規約", note: "同じ形の利用規約。" },
  { href: "/template/app/support/", title: "サポート", note: "同じ形のサポート。" },
  { href: "/template/dedicated/", title: "専用ページの書き始め", note: "アプリごとの専用ページ（CafLog・PayCycle などの組み方）。.tpl-site の中だけに効く CSS と明るい専用配色、明るい枠。" },
  { href: "/template/states/", title: "部品の状態", note: "状態ラベルとシールの印、ギャラリーの枚数、共通の枠の出し分け（App Store・明るい枠）。" },
];

export default function TemplateIndex() {
  return (
    <div className="app-shell" lang="ja">
      <main className="page privacy-page">
        <h1>テンプレートのサイト</h1>
        <p>
          アプリのページで共通に使う部分を、架空の「サンプルアプリ（架空）」で組み立てた見本です。
          新しいアプリのページを作るときに写して始め、共通部品の動きを確かめます。公開しません。
        </p>
        <ul>
          {pages.map((page) => (
            <li key={page.href}>
              <Link href={page.href}>{page.title}</Link>：{page.note}
            </li>
          ))}
        </ul>
        <h2>写すときに見るファイル</h2>
        <ul>
          <li><code>src/data/template-sample.ts</code>：架空のアプリの registry の 1 件、法務の見本</li>
          <li><code>src/app/template/app/page.tsx</code>：<code>src/app/apps/[slug]/page.tsx</code> の既定の詳細の写し</li>
          <li><code>src/components/TemplateSitePage.tsx</code> と <code>src/styles/template-site.css</code>：専用ページの書き始め。tpl- を自分のアプリの接頭辞に置き換える</li>
          <li><code>src/app/template/app/[doc]/page.tsx</code>：<code>src/app/apps/[slug]/privacy|terms|support/page.tsx</code> の形の写し</li>
        </ul>
      </main>
    </div>
  );
}
