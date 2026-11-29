import type { Metadata } from "next";
import { NotchCatPage } from "@/components/NotchCatPage";

// NotchCat のホームページ（Issue #168）。担当は Orca の子 yutodev/apps/notch-cat。
// 今は最初の画面（顔）だけ。アプリの一覧（registry）には、中身ができてから登録する。
const title = "NotchCat — AppLibrary";
const description = "AI エージェントのセッションを、画面の上の小さなアイランドにまとめて見せる macOS / Windows のアプリ。";

export const metadata: Metadata = {
  title,
  description,
  openGraph: {
    type: "website",
    url: "/apps/notch-cat/",
    siteName: "AppLibrary",
    title,
    description,
    images: [{ url: "/ogp.png", width: 1200, height: 630, alt: "AppLibrary" }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/ogp.png"] },
};

export default function Page() {
  return <NotchCatPage />;
}
