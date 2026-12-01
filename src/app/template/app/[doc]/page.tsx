import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { AppFrameHeader } from "@/components/AppFrame";
import { templateApp as app, templateBase, templateDocuments, type TemplateDoc } from "@/data/template-sample";
import "@/styles/app-page.css";
import "@/styles/app-frame.css";

const docs = Object.keys(templateDocuments) as TemplateDoc[];
const isDoc = (doc: string): doc is TemplateDoc => (docs as string[]).includes(doc);

export const dynamicParams = false;

export function generateStaticParams() {
  return docs.map((doc) => ({ doc }));
}

export async function generateMetadata({ params }: { params: Promise<{ doc: string }> }): Promise<Metadata> {
  const { doc } = await params;
  if (!isDoc(doc)) return {};
  return { title: `${templateDocuments[doc].title} — ${app.name}` };
}

/** src/app/apps/[slug]/privacy|terms|support/page.tsx の形の写し。本文は架空の見本。 */
export default async function TemplateDocPage({ params }: { params: Promise<{ doc: string }> }) {
  const { doc } = await params;
  if (!isDoc(doc)) notFound();

  return (
    <div className="app-shell" lang="ja">
      <AppFrameHeader app={app} />
      <nav className="privacy-nav" aria-label={`${app.name} のページへ戻る`}>
        <Link href={`${templateBase}/`}>← {app.name}</Link>
      </nav>
      <main className="page privacy-page" dangerouslySetInnerHTML={{ __html: templateDocuments[doc].html }} />
      <footer className="page-footer">
        {/* 本物と同じく「リンク、区切り」を並べる。末尾の区切りは CSS（.page-footer > span:last-child）が隠す。 */}
        <Link href={`${templateBase}/`}>{app.name}</Link><span> · </span>
        {docs.filter((other) => other !== doc).map((other) => (
          <Fragment key={other}>
            <Link href={`${templateBase}/${other}/`}>{templateDocuments[other].title}</Link><span> · </span>
          </Fragment>
        ))}
      </footer>
    </div>
  );
}
