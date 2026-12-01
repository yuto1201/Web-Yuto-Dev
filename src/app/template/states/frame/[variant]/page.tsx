import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppFrameView } from "@/components/AppFrameClient";
import { templateApp, templateLinks, templateOthers } from "@/data/template-sample";
import type { App } from "@/data/schema";
import type { AppLinks } from "@/lib/app-links";
import "@/styles/app-page.css";
import "@/styles/app-frame.css";
import "@/styles/template.css";

/** 架空の配布先。example.com は例示用に予約されたドメイン。 */
const storeApp: App = { ...templateApp, status: "release", appStoreUrl: "https://example.com/", price: "無料（架空）", version: "1.0（架空）" };

const variants: Record<string, { title: string; note: string; app: App; light: boolean; links: AppLinks }> = {
  store: {
    title: "App Store で公開中",
    note: "appStoreUrl があると、値段と版、App Store のリンクが出る。利用規約が無く、専用のサポートも無いときは、サポートが連絡先（/apps/#contact）を指す。",
    app: storeApp,
    light: false,
    links: { support: "/apps/#contact", privacy: templateLinks.privacy, terms: null, store: storeApp.appStoreUrl },
  },
  light: {
    title: "明るい枠に固定",
    note: "明るい専用配色のページは light を渡す。保存テーマが dark でも、帯と「このアプリについて」は明るいまま。",
    app: templateApp,
    light: true,
    links: templateLinks,
  },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(variants).map((variant) => ({ variant }));
}

export async function generateMetadata({ params }: { params: Promise<{ variant: string }> }): Promise<Metadata> {
  const { variant } = await params;
  return { title: `枠：${variants[variant]?.title ?? ""} — テンプレート` };
}

export default async function FrameVariant({ params }: { params: Promise<{ variant: string }> }) {
  const { variant } = await params;
  const v = Object.hasOwn(variants, variant) ? variants[variant] : undefined;
  if (!v) notFound();

  return (
    <AppFrameView app={v.app} light={v.light} links={v.links} storeFacts={v.links.store !== null} others={templateOthers}>
      <main className="tpl-frame-body" lang="ja" data-light={v.light ? "" : undefined}>
        <p><Link href="/template/states/">← 部品の状態</Link></p>
        <h1>枠：{v.title}</h1>
        <p>{v.note}</p>
      </main>
    </AppFrameView>
  );
}
