import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site/SiteHeader";
import { ARTICLES, getArticle, type ArticleBlock } from "@/data/writing";
import { getSiteUrl } from "@/lib/site-url";

type Params = { slug: string };

export function generateStaticParams(): Params[] {
  return ARTICLES.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<Params>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return {};
  return {
    title: article.title,
    description: article.description,
    keywords: article.tags,
    alternates: { canonical: `/writing/${slug}` },
    openGraph: {
      type: "article",
      url: `/writing/${slug}`,
      title: article.title,
      description: article.description,
      publishedTime: article.publishedAt,
      modifiedTime: article.updatedAt,
      tags: article.tags,
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.description,
    },
  };
}

function formatDate(iso: string) {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });
}

function Block({ block }: { block: ArticleBlock }) {
  switch (block.type) {
    case "heading":
      return (
        <h2 className="rv-serif mt-10 text-2xl sm:text-3xl">{block.text}</h2>
      );
    case "paragraph":
      return <p className="mt-4 leading-7">{block.text}</p>;
    case "list":
      return (
        <ul className="mt-4 list-disc space-y-2 pl-5 leading-7">
          {block.items.map((item, i) => (
            <li key={`${i}-${item}`}>{item}</li>
          ))}
        </ul>
      );
    case "code":
      return (
        <figure className="mt-5">
          <pre
            tabIndex={0}
            aria-label={block.caption ?? `${block.language} code example`}
            className="overflow-x-auto rounded-md bg-[var(--rv-code-bg)] p-4 text-[13px] leading-6 text-[var(--rv-code-ink)]"
          >
            <code data-language={block.language}>{block.code}</code>
          </pre>
          {block.caption ? (
            <figcaption className="rv-kicker mt-2">{block.caption}</figcaption>
          ) : null}
        </figure>
      );
    case "callout":
      return (
        <aside className="rv-callout mt-6">
          {block.title ? (
            <div className="rv-kicker text-[var(--rv-accent)]">
              {block.title}
            </div>
          ) : null}
          <p className="mt-1 text-sm leading-6">{block.text}</p>
        </aside>
      );
    case "link":
      return (
        <p className="mt-5">
          <Link
            href={block.href}
            className="font-medium text-[var(--rv-accent)] underline underline-offset-4"
          >
            {block.text} →
          </Link>
        </p>
      );
  }
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<Params>;
}) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const siteUrl = getSiteUrl();
  const url = `${siteUrl}/writing/${article.slug}`;
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        "@id": `${url}#article`,
        headline: article.title,
        description: article.description,
        url,
        mainEntityOfPage: url,
        datePublished: article.publishedAt,
        dateModified: article.updatedAt,
        keywords: article.tags.join(", "),
        image: `${url}/opengraph-image`,
        author: { "@type": "Person", name: "Abhishek Rana", url: siteUrl },
        publisher: { "@type": "Person", name: "Abhishek Rana", url: siteUrl },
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
          { "@type": "ListItem", position: 3, name: article.title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-2xl px-5 py-12 sm:py-16 text-[var(--rv-ink)]">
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
          /{" "}
          <Link href="/writing" className="underline-offset-4 hover:underline">
            Writing
          </Link>
        </nav>
        <article>
          <header className="mt-4">
            <h1 className="rv-serif text-3xl leading-tight sm:text-5xl">
              {article.title}
            </h1>
            <p className="rv-kicker mt-4">
              <time dateTime={article.publishedAt}>
                {formatDate(article.publishedAt)}
              </time>{" "}
              · {article.readingTimeMinutes} min read ·{" "}
              {article.tags.join(" · ")}
            </p>
          </header>
          {article.blocks.map((block, i) => (
            <Block key={i} block={block} />
          ))}
        </article>
        <footer className="mt-12 flex flex-wrap gap-x-5 gap-y-2 border-t border-[var(--rv-rule)] pt-5 text-sm">
          <Link
            href="/writing"
            className="text-[var(--rv-accent)] underline underline-offset-4"
          >
            All writing
          </Link>
          <Link
            href="/"
            className="text-[var(--rv-accent)] underline underline-offset-4"
          >
            Home
          </Link>
          <a
            href="/feed.xml"
            className="text-[var(--rv-accent)] underline underline-offset-4"
          >
            RSS feed
          </a>
        </footer>
      </main>
    </>
  );
}
