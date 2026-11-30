import Link from "next/link";
import { NotchCatDemo } from "@/components/NotchCatDemo";
import "@/styles/notchcat.css";

/** 常に最新の Mac 版（v0.9.0 から。署名と公証つきのユニバーサル版の DMG）を指す。 */
const MAC_DOWNLOAD = "https://github.com/yuto1201/Release-NotchCat/releases/latest/download/NotchCat-macOS-universal.dmg";

/** NotchCat のホームページ（Issue #168）。今は最初の画面（顔）だけ。アプリの一覧には未登録。 */
export function NotchCatPage() {
  return (
    <div className="notchcat-site" lang="ja">
      <header className="nc-bar">
        <Link className="nc-back" href="/apps/">
          <span aria-hidden="true">←</span>
          AppLibrary
        </Link>
      </header>

      <main>
        <section className="nc-hero" aria-labelledby="nc-title">
          <figure className="nc-stage">
            <NotchCatDemo />
            <figcaption className="nc-caption">
              アプリのアイランドを、架空のセッションで動かしています。拒否や許可を押しても、何も起きません。
            </figcaption>
          </figure>

          <div className="nc-copy">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="nc-icon" src="/apps/notch-cat/icon.png" alt="" width={512} height={512} />
            <h1 id="nc-title" className="nc-title">
              <span className="nc-wordmark" lang="en">NotchCat</span>
              <span className="nc-headline">
                <span className="nc-phrase">AI エージェントの様子を、</span>
                <span className="nc-phrase">画面のてっぺんに。</span>
              </span>
            </h1>
            <p className="nc-lead">
              Claude Code・Codex・Cursor・Grok・Gemini のセッションを、画面の上の小さなアイランドにまとめて見せます。どれが作業中で、どれが終わり、どれがあなたの返事を待っているかがひと目で分かります。Claude Code と Codex の許可の依頼には、アイランドからそのまま答えられます。
            </p>
            <ul className="nc-facts" aria-label="対応環境と状態">
              <li>macOS 12 以降</li>
              <li>Windows</li>
              <li>無料</li>
              <li>β テスト中（0.9）</li>
            </ul>
            <div className="nc-get">
              <a className="nc-download" href={MAC_DOWNLOAD}>
                Mac 版をダウンロード
              </a>
              <p className="nc-get-note">
                Apple シリコンと Intel の Mac に対応しています。無料で使えます。ソースコードは公開していません。Windows 版は近日公開です。
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="nc-footer">
        {/* 商標の文言は App-NotchCat の cce935b（アプリの「NotchCat について」と NOTICE）にそろえる。 */}
        <section className="nc-marks" aria-labelledby="nc-marks-title">
          <h2 id="nc-marks-title">商標について</h2>
          <p>
            Claude、Claude Code と Claude のロゴは Anthropic, PBC の、Codex と OpenAI のロゴは OpenAI の、Cursor とそのロゴは Anysphere, Inc. の、Grok とそのロゴは SpaceXSI の、Gemini、Antigravity と Antigravity のロゴは Google LLC の商標です。NotchCat は、どのツールのセッションかを示すためだけに、これらの名称とロゴを使っています。NotchCat は個人が開発した独立したアプリで、これらの企業とは提携しておらず、承認や後援も受けていません。
          </p>
        </section>
        <p className="nc-independent">NotchCat は個人が開発した独立したアプリで、紹介している AI ツールの開発元とは提携していません。</p>
      </footer>
    </div>
  );
}
