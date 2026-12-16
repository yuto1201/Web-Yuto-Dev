import { describe, expect, it } from "vitest";
import { apps, getApp } from "../src/data/registry";
import { appLinks, showsStoreFacts } from "../src/lib/app-links";
import { hasOwnPage } from "../src/lib/app-href";

describe("appLinks", () => {
  it("サポートは花島だけ専用ページ、ほかは連絡先", () => {
    expect(appLinks(getApp("flower")!).support).toBe("/apps/flower/support/");
    expect(appLinks(getApp("caflog")!).support).toBe("/apps/#contact");
  });
  it("利用規約は持つアプリだけ", () => {
    expect(appLinks(getApp("caflog")!).terms).toBe("/apps/caflog/terms/");
    expect(appLinks(getApp("sublog")!).terms).toBe("/apps/sublog/terms/");
    expect(appLinks(getApp("dev-tools")!).terms).toBeNull();
  });
  it("App Store は公開中のアプリだけ", () => {
    expect(appLinks(getApp("pay-cycle")!).store).toBe(getApp("pay-cycle")!.appStoreUrl);
    for (const slug of ["simple-pomo", "flower", "dev-tools"]) expect(appLinks(getApp(slug)!).store).toBeNull();
  });
  it("プライバシーは個別ページを持つ全アプリ（自分のサイトを持つアプリの法務はそのサイトにある）", () => {
    for (const app of apps.filter(hasOwnPage)) expect(appLinks(app).privacy).toBe(`/apps/${app.slug}/privacy/`);
  });
  it("値段と版は公開中のアプリだけ", () => {
    expect(showsStoreFacts(getApp("pay-cycle")!)).toBe(true);
    for (const slug of ["simple-pomo", "flower", "dev-tools"]) expect(showsStoreFacts(getApp(slug)!)).toBe(false);
  });
});
