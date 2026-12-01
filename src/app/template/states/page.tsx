import type { Metadata } from "next";
import Link from "next/link";
import { ScreenshotGallery } from "@/components/ScreenshotGallery";
import { SpecimenSticker } from "@/components/SpecimenSticker";
import { STATUSES } from "@/data/schema";
import { templateApp as app } from "@/data/template-sample";
import { statusLabel } from "@/lib/labels";
import { i18n } from "@/lib/site-data";
import "@/styles/app-page.css";
import "@/styles/template.css";

export const metadata: Metadata = { title: "部品の状態 — テンプレート" };

/** 部品が値によってどう見えるかを並べる。どれも架空のアプリ（templateApp）の値を変えただけ。 */
export default function TemplateStates() {
  return (
    <div className="app-shell" lang="ja">
      <main className="page tpl-states">
        <p><Link href="/template/">← テンプレートの目次</Link></p>
        <h1 className="hero-title">部品の状態</h1>

        <section className="tpl-state" aria-labelledby="tpl-status">
          <h2 className="section-title" id="tpl-status">状態（status）</h2>
          <p>ヒーローの状態ラベルは release 以外で出る。シールの印は alpha が α、beta が β で、ほかは無し。</p>
          <ul className="tpl-row">
            {STATUSES.map((status) => (
              <li key={status} data-status={status}>
                <SpecimenSticker app={{ ...app, status }} shape="round-lg" />
                <code>{status}</code>
                {status !== "release"
                  ? <span className="hero-badge hero-status">{statusLabel(status, i18n.ja)}</span>
                  : <span>（ラベルなし）</span>}
              </li>
            ))}
          </ul>
        </section>

        {[0, 1, 3].map((count) => (
          <section className="tpl-state" key={count} data-shots={count} aria-labelledby={`tpl-shots-${count}`}>
            <h2 className="section-title" id={`tpl-shots-${count}`}>ギャラリー：{count} 枚</h2>
            {count === 0 && <p>0 枚なら何も描かない。アプリのページでは Screenshots の節ごと出さない。</p>}
            {count === 1 && <p>1 枚なら前後のボタンとサムネイルを出さない。</p>}
            <ScreenshotGallery slug={app.slug} shots={app.screenshots.slice(0, count)} />
          </section>
        ))}

        <section className="tpl-state" aria-labelledby="tpl-frame">
          <h2 className="section-title" id="tpl-frame">共通の枠</h2>
          <ul>
            <li><Link href="/template/app/">既定</Link>：App Store なし、利用規約・専用サポートあり、保存テーマに従う</li>
            <li><Link href="/template/states/frame/store/">App Store で公開中</Link>：値段と版を出す。利用規約なし、サポートは連絡先へ</li>
            <li><Link href="/template/states/frame/light/">明るい枠に固定</Link>：保存テーマが dark でも枠は light のまま（data-frame-light）</li>
          </ul>
        </section>
      </main>
    </div>
  );
}
