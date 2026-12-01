"use client";

import { useSyncExternalStore } from "react";
import { detectVisitorOs, type VisitorOs } from "@/lib/visitor-os";

/** 常に最新の Mac 版（v0.9.0 から。署名と公証つきのユニバーサル版の DMG）を指す。 */
const MAC_DOWNLOAD = "https://github.com/yuto1201/Release-NotchCat/releases/latest/download/NotchCat-macOS-universal.dmg";

const noSubscription = () => () => {};
const readOs = (): VisitorOs => detectVisitorOs(navigator.userAgent, navigator.maxTouchPoints);
const serverOs = (): VisitorOs => "unknown";

/**
 * ダウンロードの案内。閲覧者の OS に合わせて、どれを一番目立たせるかだけを変える。
 * 静的に書き出した HTML と OS が分からないときは、Mac 版のボタンと Windows 版の予定を両方出す。
 * Windows 版が出たら、Windows のボタンをここに足す。
 */
export function NotchCatGet() {
  // 書き出した HTML では "unknown"、ブラウザで読み込んだあとに OS へ切り替わる。
  const os = useSyncExternalStore(noSubscription, readOs, serverOs);

  if (os === "windows") {
    return (
      <div className="nc-get" data-os={os}>
        <p className="nc-soon">Windows 版は近日公開です。</p>
        <p className="nc-get-note">無料で使えます。ソースコードは公開していません。</p>
        <a className="nc-download nc-download-quiet" href={MAC_DOWNLOAD}>
          Mac 版をダウンロード
        </a>
      </div>
    );
  }

  if (os === "mobile") {
    return (
      <div className="nc-get" data-os={os}>
        <p className="nc-soon">Mac と Windows のパソコンで使うアプリです。</p>
        <p className="nc-get-note">無料で使えます。ソースコードは公開していません。Windows 版は近日公開です。</p>
        <a className="nc-download nc-download-quiet" href={MAC_DOWNLOAD}>
          Mac 版をダウンロード
        </a>
      </div>
    );
  }

  return (
    <div className="nc-get" data-os={os}>
      <a className="nc-download" href={MAC_DOWNLOAD}>
        Mac 版をダウンロード
      </a>
      <p className="nc-get-note">
        Apple シリコンと Intel の Mac に対応しています。無料で使えます。ソースコードは公開していません。Windows 版は近日公開です。
      </p>
    </div>
  );
}
