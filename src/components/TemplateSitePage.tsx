import type { App } from "@/data/schema";
import { ScreenshotGallery } from "@/components/ScreenshotGallery";
import { statusLabel } from "@/lib/labels";
import { i18n } from "@/lib/site-data";
import "@/styles/template-site.css";

/**
 * 専用ページの書き始め（テンプレートのサイト、Issue #180）。CafLog・SubLog・PayCycle と同じ組み方。
 * 写すときは tpl- を自分のアプリの接頭辞（例: paycycle-）に置き換え、src/styles/template-site.css も同じく写す。
 * - 境界は .tpl-site。CSS はこの中だけに効かせる（App Router は遷移後も CSS を残すため）。
 * - アプリの名前・機能・画面・配布先は registry（app）から取る。ここに事実を書き足さない。
 * - プライバシー・利用規約・サポート・← AppLibrary は共通の枠（AppFrame）が持つので、ここには置かない。
 */
export function TemplateSitePage({ app }: { app: App }) {
  const iconSrc = `/apps/${app.slug}/${app.icon}`;

  return (
    <div className="tpl-site" id="tpl-top" lang="ja">
      <a className="tpl-skip" href="#tpl-main">本文へスキップ</a>
      <header className="tpl-header">
        <div className="tpl-wrap tpl-nav">
          <a className="tpl-brand" href="#tpl-top" aria-label={`${app.name} ページの先頭へ`}>
            {/* 静的出力のため素の img を使う。 */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={iconSrc} width={32} height={32} alt="" />
            <span>{app.name}</span>
          </a>
          <nav className="tpl-links" aria-label={`${app.name} ページ内ナビゲーション`}>
            <a href="#screenshots">画面</a>
            <a href="#features">できること</a>
            <a href="#questions">よくある質問</a>
          </nav>
        </div>
      </header>

      <main id="tpl-main" tabIndex={-1}>
        <section className="tpl-hero" aria-labelledby="tpl-title">
          <div className="tpl-wrap tpl-hero-grid">
            <div>
              {app.status !== "release" && <p className="tpl-status">{statusLabel(app.status, i18n.ja)}</p>}
              {/* h1 は実テキストのアプリ名を含める。大きな見出しはアプリの一言に置き換える。 */}
              <h1 id="tpl-title" className="tpl-headline">
                <span className="tpl-sr-only">{app.name} — </span>ここに、アプリの<br />一言を置く。
              </h1>
              <p className="tpl-intro">{app.description}</p>
              <div className="tpl-actions">
                {app.appStoreUrl ? (
                  <a className="tpl-button" href={app.appStoreUrl} target="_blank" rel="noopener noreferrer">App Store で入手</a>
                ) : (
                  <a className="tpl-button" href="#screenshots">画面を見る</a>
                )}
                <a className="tpl-text-link" href="#features">できること →</a>
              </div>
              <p className="tpl-meta">{app.platforms.join(" / ")}</p>
            </div>
            <figure className="tpl-hero-icon">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={iconSrc} width={240} height={240} alt={`${app.name} のアプリアイコン`} />
            </figure>
          </div>
        </section>

        {app.screenshots.length > 0 && (
          <section id="screenshots" className="tpl-section" aria-labelledby="tpl-screens-title">
            <div className="tpl-wrap">
              <h2 id="tpl-screens-title" className="tpl-section-title">アプリの画面</h2>
              <ScreenshotGallery slug={app.slug} shots={app.screenshots} />
            </div>
          </section>
        )}

        <section id="features" className="tpl-section" aria-labelledby="tpl-features-title">
          <div className="tpl-wrap">
            <h2 id="tpl-features-title" className="tpl-section-title">できること</h2>
            <ul className="tpl-features">
              {app.features.map((feature) => (
                <li key={feature.title}>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="questions" className="tpl-section" aria-labelledby="tpl-questions-title">
          <div className="tpl-wrap">
            <h2 id="tpl-questions-title" className="tpl-section-title">よくある質問</h2>
            {/* 質問は標準の details。答えの中のリンクは文の一部なので残してよい。 */}
            <div className="tpl-questions">
              <details>
                <summary>これは実在するアプリですか？</summary>
                <p>いいえ。テンプレートのサイトのための架空のアプリです。</p>
              </details>
              <details>
                <summary>質問はいくつ置けばよいですか？</summary>
                <p>アプリの利用者が実際に迷うことだけを置きます。根拠のない数字や効果は書きません。</p>
              </details>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
