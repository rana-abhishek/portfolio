import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/site/SiteHeader";
import { TrackedExternalLink } from "@/components/site/TrackedExternalLink";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { getSiteUrl } from "@/lib/site-url";

const { identity, projects } = PORTFOLIO_DATA;

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((p) => p.id === slug);
  if (!project) return {};
  const path = `/projects/${slug}`;
  return {
    title: project.title,
    description: project.tagline,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      url: path,
      title: `${project.title} | Abhishek Rana`,
      description: project.tagline,
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} | Abhishek Rana`,
      description: project.tagline,
    },
  };
}

const linkClass =
  "underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rv-accent)]";

export default async function ProjectCaseStudyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projects.find((p) => p.id === slug);
  if (!project) notFound();

  const siteUrl = getSiteUrl();
  const url = `${siteUrl}/projects/${project.id}`;

  // No phone number or email in structured data.
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": `${url}#creativework`,
        url,
        name: project.title,
        headline: project.title,
        description: project.tagline,
        abstract: project.problem,
        genre: project.category,
        keywords: project.stack.join(", "),
        author: { "@type": "Person", name: identity.name, url: siteUrl },
        creator: { "@type": "Person", name: identity.name, url: siteUrl },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
          {
            "@type": "ListItem",
            position: 2,
            name: "Projects",
            item: `${siteUrl}/#projects`,
          },
          { "@type": "ListItem", position: 3, name: project.title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <SiteHeader />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <main
        id="main"
        className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 sm:py-16"
        style={{ background: "var(--rv-paper)", color: "var(--rv-ink)" }}
      >
        <nav
          aria-label="Case study navigation"
          className="mb-10 flex flex-wrap gap-x-5 gap-y-2 text-sm"
        >
          <Link
            href="/#projects"
            className={linkClass}
            style={{ color: "var(--rv-accent)" }}
          >
            ← All projects
          </Link>
        </nav>

        <article>
          <header className="mb-10">
            <p className="rv-kicker">{project.category}</p>
            <h1 className="rv-serif mt-3 text-4xl leading-tight sm:text-5xl">
              {project.title}
            </h1>
            <p
              className="mt-4 text-lg leading-relaxed"
              style={{ color: "var(--rv-muted)" }}
            >
              {project.tagline}
            </p>
            <p className="rv-kicker mt-4">
              {project.role} · {project.timeframe}
            </p>
            {project.disclaimer && (
              <p className="rv-callout mt-5 text-sm font-medium">
                {project.disclaimer}
              </p>
            )}
            {project.links && (
              <ul className="mt-5 flex flex-wrap gap-3">
                {project.links.map((link, i) => (
                  <li key={link.href}>
                    <TrackedExternalLink
                      href={link.href}
                      event={link.event}
                      slug={project.id}
                      className={`inline-flex min-h-11 items-center rounded-full border px-5 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rv-accent)] ${
                        i === 0
                          ? "border-[var(--rv-accent)] bg-[var(--rv-accent)] text-[var(--rv-paper)]"
                          : "border-[var(--rv-rule)] text-[var(--rv-accent)]"
                      }`}
                    >
                      {link.label}
                      <span className="sr-only"> (opens in a new tab)</span>
                      <span aria-hidden="true">&nbsp;↗</span>
                    </TrackedExternalLink>
                  </li>
                ))}
              </ul>
            )}
          </header>

          <section aria-labelledby="problem" className="mb-8">
            <h2 id="problem" className="rv-kicker mb-2">
              Problem
            </h2>
            <p className="leading-relaxed">{project.problem}</p>
          </section>

          <section aria-labelledby="solution" className="mb-8">
            <h2 id="solution" className="rv-kicker mb-2">
              Solution
            </h2>
            <p className="leading-relaxed">{project.solution}</p>
          </section>

          {project.sections?.map((section) => (
            <section
              key={section.id}
              aria-labelledby={section.id}
              className="mb-8"
            >
              <h2 id={section.id} className="rv-kicker mb-2">
                {section.title}
              </h2>
              {section.paragraphs.map((text) => (
                <p key={text} className="mb-3 leading-relaxed">
                  {text}
                </p>
              ))}
              {section.bullets && (
                <ul className="list-disc space-y-1.5 pl-5 leading-relaxed">
                  {section.bullets.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {project.screenshots && (
            <section aria-labelledby="screenshots" className="mb-8">
              <h2 id="screenshots" className="rv-kicker mb-3">
                Screenshots (sample data)
              </h2>
              <ul className="grid items-start gap-4 sm:grid-cols-[2fr_1fr]">
                {project.screenshots.map((shot) => (
                  <li key={shot.src}>
                    <Image
                      src={shot.src}
                      alt={shot.alt}
                      width={shot.width}
                      height={shot.height}
                      sizes="(min-width: 768px) 480px, 90vw"
                      className="h-auto w-full rounded-lg border"
                      style={{ borderColor: "var(--rv-rule)" }}
                    />
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="impact" className="mb-8 rv-callout">
            <h2 id="impact" className="rv-kicker mb-2">
              Impact
            </h2>
            <ul className="list-disc space-y-1.5 pl-5 leading-relaxed">
              {project.impact.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="architecture" className="mb-8">
            <h2 id="architecture" className="rv-kicker mb-3">
              Architecture
            </h2>
            <ol className="space-y-3">
              {project.architectureNodes.map((node) => (
                <li
                  key={node.step}
                  className="border-l-2 pl-4"
                  style={{ borderColor: "var(--rv-rule)" }}
                >
                  <p className="font-semibold">{node.step}</p>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: "var(--rv-muted)" }}
                  >
                    {node.detail}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          <section aria-labelledby="stack" className="mb-4">
            <h2 id="stack" className="rv-kicker mb-2">
              Stack
            </h2>
            <ul className="flex flex-wrap gap-2">
              {project.stack.map((s) => (
                <li
                  key={s}
                  className="rounded-full border px-3 py-1 font-mono text-xs"
                  style={{ borderColor: "var(--rv-rule)" }}
                >
                  {s}
                </li>
              ))}
            </ul>
          </section>
        </article>
      </main>
    </>
  );
}
