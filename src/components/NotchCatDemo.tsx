"use client";

import { useEffect, useRef } from "react";

/** App-NotchCat の windows/demo が作る 1 ファイルの JS（出どころは docs/design/app-page.md）。そのまま配信する。 */
const DEMO_URL = "/apps/notch-cat/notchcat-demo.js";

type NotchDemo = { destroy(): void };
type DemoModule = { mountNotchDemo(element: HTMLElement, options: { lang: "ja" | "en" }): NotchDemo };

/**
 * アプリの本物のアイランドを、架空のセッションで動かすデモ。読み込んだ時点で document に触るので、
 * 描いたあとに読み込む。中身は飾りで、デモ自身が外枠に aria-hidden を付ける。
 */
export function NotchCatDemo() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let demo: NotchDemo | undefined;
    let gone = false;
    import(/* webpackIgnore: true */ /* turbopackIgnore: true */ DEMO_URL)
      .then(({ mountNotchDemo }: DemoModule) => {
        if (!gone && ref.current) demo = mountNotchDemo(ref.current, { lang: "ja" });
      })
      .catch(() => {
        // 読み込めなくてもページの本文はそのまま読める。枠は空のまま残す。
      });
    return () => {
      gone = true;
      demo?.destroy();
    };
  }, []);

  return <div className="nc-demo" ref={ref} />;
}
