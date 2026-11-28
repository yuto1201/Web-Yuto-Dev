import type { Metadata } from "next";

// NotchCat のホームページ（Issue #168）。担当は Orca の子 yutodev/apps/notch-cat。
// まだ空のページ。アプリの一覧（registry）には、中身ができてから登録する。
const title = "NotchCat — AppLibrary";

export const metadata: Metadata = {
  title,
  openGraph: {
    type: "website",
    url: "/apps/notch-cat/",
    siteName: "AppLibrary",
    title,
    images: [{ url: "/ogp.png", width: 1200, height: 630, alt: "AppLibrary" }],
  },
  twitter: { card: "summary_large_image", title, images: ["/ogp.png"] },
};

export default function NotchCatPage() {
  return <main lang="ja" />;
}
