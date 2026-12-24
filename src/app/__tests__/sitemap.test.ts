import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { ARTICLES } from "@/data/writing";
import { getSiteUrl } from "@/lib/site-url";

describe("sitemap", () => {
  const urls = sitemap().map((e) => e.url);
  const base = getSiteUrl();

  it("lists static pages", () => {
    for (const path of ["", "/lab", "/resume", "/writing", "/privacy"]) {
      expect(urls).toContain(`${base}${path}`);
    }
  });

  it("lists every article", () => {
    for (const a of ARTICLES) expect(urls).toContain(`${base}/writing/${a.slug}`);
  });

  it("lists every project", () => {
    for (const p of PORTFOLIO_DATA.projects) expect(urls).toContain(`${base}/projects/${p.id}`);
  });

  it("has no duplicates", () => {
    expect(new Set(urls).size).toBe(urls.length);
  });
});
