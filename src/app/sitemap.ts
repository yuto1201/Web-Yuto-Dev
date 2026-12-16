import type { MetadataRoute } from "next";
import project from "../../config/project.json";
import { apps } from "@/data/registry";
import { supportDocuments } from "@/data/support/registry";
import { termsDocuments } from "@/data/terms/registry";
import { hasOwnPage } from "@/lib/app-href";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "",
    "apps/",
    "privacy/",
    "terms/",
    ...apps.filter(hasOwnPage).flatMap((app) => [`apps/${app.slug}/`, `apps/${app.slug}/privacy/`]),
    ...apps.filter((app) => termsDocuments[app.slug]).map((app) => `apps/${app.slug}/terms/`),
    ...apps.filter((app) => supportDocuments[app.slug]).map((app) => `apps/${app.slug}/support/`),
  ];

  return paths.map((path) => ({ url: new URL(path, project.productionUrl).href }));
}
