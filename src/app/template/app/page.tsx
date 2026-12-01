import type { Metadata } from "next";
import { AppFrameView } from "@/components/AppFrameClient";
import { ScreenshotGallery } from "@/components/ScreenshotGallery";
import { SpecimenSticker } from "@/components/SpecimenSticker";
import { statusLabel } from "@/lib/labels";
import { i18n } from "@/lib/site-data";
import { templateApp as app, templateLinks, templateOthers } from "@/data/template-sample";
import "@/styles/app-page.css";
import "@/styles/app-frame.css";

export const metadata: Metadata = { title: `${app.name} — テンプレート`, description: app.tagline };

/**
 * src/app/apps/[slug]/page.tsx の既定の詳細（専用ページを持たないアプリ）の写し。
 * 本物は AppFrame（サーバー側）が registry から links と others を決める。ここでは架空の値を AppFrameView へ直接渡す。
 */
export default function TemplateAppPage() {
  return (
    <AppFrameView app={app} light={false} links={templateLinks} storeFacts={false} others={templateOthers}>
      <div className="app-shell" lang="ja">
        <header className="hero">
          <div className="hero-inner">
            <div className="hero-lead">
              <div className="hero-copy">
                <h1 className="hero-title">{app.name}</h1>
                <p className="hero-tagline">{app.tagline}</p>
              </div>
              {app.icon ? <SpecimenSticker app={app} shape="round-lg" /> : null}
            </div>
            <p className="hero-desc">{app.description}</p>
            <div className="hero-meta-row">
              {app.status !== "release" && (
                <span className="hero-badge hero-status">{statusLabel(app.status, i18n.ja)}</span>
              )}
              {app.platforms.map((platform) => (
                <span className="hero-badge" key={platform}>{platform}</span>
              ))}
            </div>
            <div className="hero-actions">
              <a className="btn btn-ghost" href="#features">機能を見る</a>
            </div>
          </div>
        </header>

        <main className="page">
          <section id="features" className="features">
            <h2 className="section-title" lang="en">Features</h2>
            <ul className="feature-list">
              {app.features.map((feature) => (
                <li className="feature-row" key={feature.title}>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </li>
              ))}
            </ul>
          </section>

          <section id="screenshots" className="screenshots">
            <h2 className="section-title" lang="en">Screenshots</h2>
            <ScreenshotGallery slug={app.slug} shots={app.screenshots} />
          </section>
        </main>
      </div>
    </AppFrameView>
  );
}
