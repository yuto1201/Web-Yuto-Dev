import { describe, expect, it } from "vitest";
import { detectVisitorOs } from "../src/lib/visitor-os";

const UA = {
  macChrome: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36",
  macSafari: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15",
  macFirefox: "Mozilla/5.0 (Macintosh; Intel Mac OS X 15.6; rv:145.0) Gecko/20100101 Firefox/145.0",
  winEdge: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36 Edg/142.0.0.0",
  winFirefox: "Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:145.0) Gecko/20100101 Firefox/145.0",
  iPhone: "Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1",
  android: "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Mobile Safari/537.36",
  linux: "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36",
};

describe("detectVisitorOs", () => {
  it("Mac は Chrome・Safari・Firefox のどれでも Mac", () => {
    for (const ua of [UA.macChrome, UA.macSafari, UA.macFirefox]) expect(detectVisitorOs(ua, 0)).toBe("mac");
  });
  it("Windows は Edge・Firefox のどちらでも Windows", () => {
    for (const ua of [UA.winEdge, UA.winFirefox]) expect(detectVisitorOs(ua, 0)).toBe("windows");
  });
  it("Mac を名乗る iPad はタッチの点で見分ける", () => {
    expect(detectVisitorOs(UA.macSafari, 5)).toBe("mobile");
  });
  it("iPhone と Android はスマートフォン", () => {
    expect(detectVisitorOs(UA.iPhone, 5)).toBe("mobile");
    expect(detectVisitorOs(UA.android, 5)).toBe("mobile");
  });
  it("Linux などは分からないまま", () => {
    expect(detectVisitorOs(UA.linux, 0)).toBe("unknown");
    expect(detectVisitorOs("", 0)).toBe("unknown");
  });
});
