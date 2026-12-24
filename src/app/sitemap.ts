import type { MetadataRoute } from "next";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { getSortedArticles } from "@/data/writing";
import { getSiteUrl } from "@/lib/site-url";

const HOME_LAST_MODIFIED = "2026-12-21";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  const articles = getSortedArticles();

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
    {
      url: `${siteUrl}/resume`,
      lastModified: HOME_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${siteUrl}/writing`,
      lastModified: articles[0]?.updatedAt ?? HOME_LAST_MODIFIED,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${siteUrl}/privacy`,
      lastModified: "2026-12-24",
      changeFrequency: "yearly",
      priority: 0.2,
    },
    ...articles.map((a) => ({
      url: `${siteUrl}/writing/${a.slug}`,
      lastModified: a.updatedAt,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
    ...PORTFOLIO_DATA.projects.map((p) => ({
      url: `${siteUrl}/projects/${p.id}`,
      changeFrequency: "yearly" as const,
      priority: 0.6,
    })),
  ];
}
