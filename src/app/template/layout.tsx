import type { Metadata } from "next";
import type { ReactNode } from "react";

// テンプレートのサイト（Issue #180、site-template ブランチだけ）。公開しないので検索に載せない。sitemap にも入れない。
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function TemplateLayout({ children }: { children: ReactNode }) {
  return children;
}
