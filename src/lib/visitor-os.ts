/**
 * 閲覧者のパソコンの OS を、ダウンロードの案内の並べ方のためだけに見分ける。
 * 偽装できる値なので、出し分けは並び順と目立たせ方だけにして、どの案内も必ずどこかに残す。
 */
export type VisitorOs = "mac" | "windows" | "mobile" | "unknown";

export function detectVisitorOs(userAgent: string, maxTouchPoints: number): VisitorOs {
  // 縮めた User-Agent（Chrome など）にも OS の部分は残る。
  if (/\b(iPhone|iPod|Android)\b/u.test(userAgent)) return "mobile";
  if (/\biPad\b/u.test(userAgent)) return "mobile";
  if (/\bWindows NT\b/u.test(userAgent)) return "windows";
  if (/\bMacintosh\b/u.test(userAgent)) {
    // iPad の Safari は Mac を名乗る。タッチの点が複数あれば iPad とみなす。
    return maxTouchPoints > 1 ? "mobile" : "mac";
  }
  return "unknown";
}
