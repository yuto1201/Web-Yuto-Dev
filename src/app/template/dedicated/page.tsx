import type { Metadata } from "next";
import { AppFrameView } from "@/components/AppFrameClient";
import { TemplateSitePage } from "@/components/TemplateSitePage";
import { templateApp as app, templateLinks, templateOthers } from "@/data/template-sample";
import "@/styles/app-page.css";
import "@/styles/app-frame.css";

export const metadata: Metadata = { title: `${app.name}（専用ページ） — テンプレート`, description: app.tagline };

/**
 * 専用ページの見本。本物では src/app/apps/[slug]/page.tsx に
 *   if (app.slug === "<slug>") return framed(<XxxPage app={app} />);
 * を足し、明るい専用配色なら light-frame の slug 一覧にも足す。ここでは架空の値を AppFrameView へ直接渡す。
 */
export default function TemplateDedicated() {
  return (
    <AppFrameView app={app} light links={templateLinks} storeFacts={false} others={templateOthers}>
      <TemplateSitePage app={app} />
    </AppFrameView>
  );
}
