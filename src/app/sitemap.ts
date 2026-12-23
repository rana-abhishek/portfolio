import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/site-url";

const HOME_LAST_MODIFIED = "2026-12-21";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();

  return [
    {
      url: siteUrl,
      lastModified: HOME_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${siteUrl}/lab`,
      lastModified: HOME_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.7,
    },
  ];
}
