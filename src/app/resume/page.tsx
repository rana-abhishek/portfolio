import type { Metadata } from "next";
import Link from "next/link";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { getSiteUrl } from "@/lib/site-url";

const { identity, experience, projects, skillGroups } = PORTFOLIO_DATA;

const companies = experience.map((job) => job.company.split(" — ")[0]).join(", ");
const description = `${identity.name} — ${identity.title}. ${identity.yearsExperience}+ years of experience: ${companies}. Career history, skills, projects and education.`;

export const metadata: Metadata = {
  title: "Resume",
  description,
  alternates: {
    canonical: "/resume",
  },
  openGraph: {
    type: "profile",
    locale: "en_US",
    url: "/resume",
    siteName: "Abhishek Rana — The AI Frontend Review",
    title: `${identity.name} — Resume`,
    description,
    images: [{ url: "/opengraph-image", width: 1200, height: 630, alt: `${identity.name} — Resume` }],
  },
  twitter: {
    card: "summary_large_image",
    title: `${identity.name} — Resume`,
    description,
    images: ["/opengraph-image"],
  },
};

const sectionHeading =
  "font-mono text-xs uppercase tracking-[0.18em] print:tracking-normal text-[var(--rv-muted)] print:text-black border-b border-[var(--rv-rule)] pb-2 mb-5 break-after-avoid";
// Print-only colour is intentionally fixed so paper output is legible in any theme.
const muted = "text-[var(--rv-muted)] print:text-[#333]";

export default function ResumePage() {
  const siteUrl = getSiteUrl();
  const personId = `${siteUrl}/#person`;

  // No phone number or email in structured data.
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${siteUrl}/resume#profilepage`,
        url: `${siteUrl}/resume`,
        name: `${identity.name} — Resume`,
        isPartOf: { "@id": `${siteUrl}/#website` },
        mainEntity: { "@id": personId },
      },
      {
        "@type": "Person",
        "@id": personId,
        name: identity.name,
        jobTitle: identity.title,
        url: siteUrl,
        sameAs: [identity.github, identity.linkedin],
        alumniOf: {
          "@type": "CollegeOrUniversity",
          name: identity.education.institution,
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <main
        id="main"
        className="mx-auto w-full max-w-3xl bg-[var(--rv-paper)] text-[var(--rv-ink)] px-5 py-10 sm:px-8 sm:py-16 print:max-w-none print:px-0 print:py-0 print:bg-white print:text-black"
      >
        <nav className="rv-no-print mb-10 flex flex-wrap items-center justify-between gap-3 text-sm">
          <Link
            href="/"
            className="underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rv-accent)]"
            style={{ color: "var(--rv-accent)" }}
          >
            ← Back to portfolio
          </Link>
          <a
            href="/resume.pdf"
            download="Abhishek-Rana-Resume.pdf"
            className="rounded border border-[var(--rv-rule)] px-3 py-1.5 font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rv-accent)]"
          >
            Download PDF
          </a>
        </nav>

        <header className="mb-10">
          <h1 className="font-[family-name:var(--font-playfair)] text-4xl sm:text-5xl leading-tight">
            {identity.name}
          </h1>
          <p className="mt-2 text-lg">{identity.title}</p>
          <p className={`mt-1 text-sm ${muted}`}>{identity.location}</p>
          <p className="mt-3 text-sm">
            <a href={`mailto:${identity.email}`} className="underline underline-offset-4">
              {identity.email}
            </a>
            {" · "}
            <a href={identity.github} className="underline underline-offset-4">
              <span className="print:hidden">GitHub</span>
              <span className="hidden print:inline">{identity.github.replace(/^https?:\/\/(www\.)?|\/$/g, "")}</span>
            </a>
            {" · "}
            <a href={identity.linkedin} className="underline underline-offset-4">
              <span className="print:hidden">LinkedIn</span>
              <span className="hidden print:inline">{identity.linkedin.replace(/^https?:\/\/(www\.)?|\/$/g, "")}</span>
            </a>
            <span className="rv-no-print">
              {" · "}
              <Link href="/#contact" className="underline underline-offset-4">
                Contact
              </Link>
            </span>
            <span className="hidden print:inline">
              {" · "}
              {identity.website.replace(/^https?:\/\//, "")}
            </span>
          </p>
        </header>

        <section aria-labelledby="experience" className="mb-10">
          <h2 id="experience" className={sectionHeading}>
            Experience
          </h2>
          <div className="space-y-8">
            {experience.map((job) => (
              <article key={job.id} className="break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="text-lg font-semibold">{job.role}</h3>
                  <p className={`font-mono text-xs ${muted}`}>{job.period}</p>
                </div>
                <p className={`text-sm ${muted}`}>
                  {[job.company, job.location].filter(Boolean).join(" · ")}
                </p>
                <p className="mt-2 text-sm leading-relaxed">{job.summary}</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed">
                  {job.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
                <p className={`mt-2 font-mono text-xs ${muted}`}>{job.stack.join(" · ")}</p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="skills" className="mb-10">
          <h2 id="skills" className={sectionHeading}>
            Skills
          </h2>
          <div className="space-y-5">
            {skillGroups.map((g) => (
              <div key={g.group} className="break-inside-avoid">
                <h3 className="text-sm font-semibold">{g.group}</h3>
                <p className={`text-xs ${muted}`}>{g.focus}</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm">
                  {g.skills.map((s) => (
                    <li key={s.name}>
                      {s.name} <span className={muted}>— {s.years}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="projects" className="mb-10">
          <h2 id="projects" className={sectionHeading}>
            Selected Projects
          </h2>
          <div className="space-y-6">
            {projects.map((p) => (
              <article key={p.id} className="break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                  <h3 className="text-base font-semibold">{p.title}</h3>
                  <p className={`font-mono text-xs ${muted}`}>{p.timeframe}</p>
                </div>
                <p className="mt-1 text-sm leading-relaxed">{p.tagline}</p>
                <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm">
                  {p.impact.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
                <p className={`mt-1 font-mono text-xs ${muted}`}>{p.stack.join(" · ")}</p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="education" className="break-inside-avoid">
          <h2 id="education" className={sectionHeading}>
            Education
          </h2>
          <p className="text-sm font-semibold">{identity.education.degree}</p>
          <p className={`text-sm ${muted}`}>
            {identity.education.institution} · {identity.education.location}
          </p>
        </section>
      </main>
    </>
  );
}
