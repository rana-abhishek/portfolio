import { getSortedArticles } from "@/data/writing";
import { getSiteUrl } from "@/lib/site-url";

function esc(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function rfc822(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toUTCString();
}

export function GET() {
  const siteUrl = getSiteUrl();
  const articles = getSortedArticles();
  const lastBuildDate = articles.length
    ? rfc822(articles.map((a) => a.updatedAt).sort().at(-1) as string)
    : new Date(0).toUTCString();

  const items = articles
    .map((a) => {
      const link = `${siteUrl}/writing/${a.slug}`;
      return `    <item>
      <title>${esc(a.title)}</title>
      <link>${esc(link)}</link>
      <guid isPermaLink="true">${esc(link)}</guid>
      <pubDate>${rfc822(a.publishedAt)}</pubDate>
      <description>${esc(a.description)}</description>
${a.tags.map((t) => `      <category>${esc(t)}</category>`).join("\n")}
    </item>`;
    })
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Abhishek Rana — Writing</title>
    <link>${esc(`${siteUrl}/writing`)}</link>
    <description>Engineering deep dives on AI frontend engineering, React streaming and Next.js.</description>
    <language>en</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${esc(`${siteUrl}/feed.xml`)}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, max-age=0, s-maxage=3600",
    },
  });
}
