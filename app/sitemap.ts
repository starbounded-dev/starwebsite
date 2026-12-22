import type { MetadataRoute } from "next";
import { docsHref, docsPages } from "@/lib/docs-nav";
import { siteUrl } from "@/lib/navigation";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = ["/", "/lux", "/lux/roadmap", ...docsPages.map((page) => docsHref(page.slug))];
  return paths.map((path) => ({ url: siteUrl + path }));
}
