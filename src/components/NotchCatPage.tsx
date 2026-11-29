import Link from "next/link";
import "@/styles/notchcat.css";

/**
 * アイランドの表示例。App-NotchCat（0c64908）の日本語の表示（windows/src/core/ja.ts の
 * 「許可待ち」「作業中」「完了」「拒否」「許可」）と状態の色（windows/src/style.css）に合わせた絵で、
 * 実際のアプリの画面ではない。プロジェクト名と数値は架空。
 */
const SESSIONS = [
  { project: "api-server", tool: "Claude Code", status: "許可待ち", tone: "waiting" },
  { project: "web-app", tool: "Codex", status: "作業中", tone: "working" },
  { project: "docs", tool: "Cursor", status: "完了", tone: "done" },
] as const;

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
            <div className="nc-island" aria-hidden="true">
              <div className="nc-island-head">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img className="nc-island-cat" src="/apps/notch-cat/cat-white.png" alt="" width={96} height={96} />
                <span className="nc-island-count">セッション 3</span>
                <span className="nc-notch-gap" />
                <span className="nc-limits">
                  <span className="nc-limit">5時間 42%</span>
                  <span className="nc-limit">1週間 18%</span>
                </span>
              </div>
              <ul className="nc-sessions">
                {SESSIONS.map((session) => (
                  <li className="nc-session" data-tone={session.tone} key={session.project}>
                    <span className="nc-dot" />
                    <span className="nc-project">{session.project}</span>
                    <span className="nc-tool">{session.tool}</span>
                    <span className="nc-status">{session.status}</span>
                    {session.tone === "waiting" && (
                      <span className="nc-ask">
                        <code className="nc-command">npm run test</code>
                        <span className="nc-choice">拒否</span>
                        <span className="nc-choice nc-choice-yes">許可</span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <figcaption className="nc-caption">アイランドの表示例です。</figcaption>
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
            <p className="nc-soon">ダウンロードは準備中です。</p>
          </div>
        </section>
      </main>

      <footer className="nc-footer">
        <p>NotchCat は個人で開発しているアプリで、紹介している各 AI ツールの開発元とは関係ありません。</p>
      </footer>
    </div>
  );
}
