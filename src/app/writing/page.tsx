import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/site/SiteHeader";
import { getSortedArticles } from "@/data/writing";
import { getSiteUrl } from "@/lib/site-url";

export const metadata: Metadata = {
  title: "Writing",
  description:
    "Engineering deep dives by Abhishek Rana on LLM streaming in React, grounded RAG and generative UI in Next.js.",
  alternates: {
    canonical: "/writing",
    types: { "application/rss+xml": "/feed.xml" },
  },
  openGraph: {
    type: "website",
    url: "/writing",
    title: "Writing — Abhishek Rana",
  },
};

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export default function WritingIndexPage() {
  const siteUrl = getSiteUrl();
  const articles = getSortedArticles();

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${siteUrl}/writing#collection`,
        url: `${siteUrl}/writing`,
        name: "Writing — Abhishek Rana",
        hasPart: articles.map((a) => ({
          "@type": "TechArticle",
          headline: a.title,
          url: `${siteUrl}/writing/${a.slug}`,
          datePublished: a.publishedAt,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "Writing",
            item: `${siteUrl}/writing`,
          },
        ],
      },
    ],
  };

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl px-5 py-12 sm:py-16 text-[var(--rv-ink)]">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <nav aria-label="Breadcrumb" className="rv-kicker">
          <Link href="/" className="underline-offset-4 hover:underline">
            Home
          </Link>{" "}
          / Writing
        </nav>
        <h1 className="rv-serif mt-3 text-4xl sm:text-5xl">Writing.</h1>
        <p className="mt-3 max-w-xl text-[var(--rv-muted)]">
          Deep dives on AI frontend engineering, grounded in the code running on
          this site.
        </p>
        <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-sm">
          <Link
            href="/lab"
            className="text-[var(--rv-accent)] underline underline-offset-4"
          >
            AI UX Lab
          </Link>
          <Link
            href="/#copilot"
            className="text-[var(--rv-accent)] underline underline-offset-4"
          >
            Live Copilot
          </Link>
          <a
            href="/feed.xml"
            className="text-[var(--rv-accent)] underline underline-offset-4"
          >
            RSS feed
          </a>
        </p>

        <ul className="mt-10 divide-y divide-[var(--rv-rule)] border-y border-[var(--rv-rule)]">
          {articles.map((a) => (
            <li key={a.slug} className="py-6">
              <div className="rv-kicker">
                <time dateTime={a.publishedAt}>
                  {formatDate(a.publishedAt)}
                </time>{" "}
                · {a.readingTimeMinutes} min read
              </div>
              <h2 className="rv-serif mt-2 text-2xl sm:text-3xl leading-tight">
                <Link
                  href={`/writing/${a.slug}`}
                  className="hover:text-[var(--rv-accent)]"
                >
                  {a.title}
                </Link>
              </h2>
              <p className="mt-2 text-sm text-[var(--rv-muted)]">
                {a.description}
              </p>
              <p className="rv-kicker mt-3">{a.tags.join(" · ")}</p>
            </li>
          ))}
        </ul>
      </main>
    </>
  );
}
