import Link from "next/link";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { PROJECT_GROUPS } from "@/data/portfolio-client";

export function ProjectsSection() {
  return (
    <section
      id="projects"
      className="py-12 border-t border-[var(--rv-rule)] scroll-mt-8"
    >
      <div className="mb-6">
        <div className="rv-kicker text-[var(--rv-accent)]">
          PRODUCTION CASE STUDIES
        </div>
        <h2 className="rv-serif mt-2 text-3xl text-[var(--rv-ink)]">
          What the arc produced.
        </h2>
      </div>

      {PROJECT_GROUPS.map((group) => (
        <div key={group.id} className="mt-8 first-of-type:mt-0">
          <h3 className="rv-kicker mb-4 text-[var(--rv-muted)]">
            {group.title}
          </h3>
          <div className="grid gap-5 md:grid-cols-2">
            {PORTFOLIO_DATA.projects
              .filter((project) => project.group === group.id)
              .map((project) => (
                <article
                  key={project.id}
                  className="rounded-xl border border-[var(--rv-rule)] bg-[var(--rv-surface)] p-5 flex flex-col justify-between transition hover:border-[var(--rv-accent)]/60"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded border border-[var(--rv-accent)]/30 bg-[var(--rv-accent-soft)] px-2 py-0.5 font-mono text-[11px] text-[var(--rv-accent)] max-sm:text-xs">
                        {project.category}
                      </span>
                      <span className="font-mono text-xs text-[var(--rv-muted)] max-sm:text-[13px]">
                        {project.timeframe}
                      </span>
                    </div>

                    <h4 className="rv-serif mt-3 text-xl text-[var(--rv-ink)]">
                      {project.title}
                    </h4>
                    <p className="mt-2 text-sm text-[var(--rv-muted)] leading-relaxed max-sm:text-[15px]">
                      {project.tagline}
                    </p>

                    <div className="mt-4 space-y-1.5">
                      {project.impact.map((item) => (
                        <div
                          key={item}
                          className="flex items-start gap-2 text-xs text-[var(--rv-ink)] max-sm:text-[15px] max-sm:leading-relaxed"
                        >
                          <span
                            aria-hidden="true"
                            className="text-[var(--rv-emerald)] mt-0.5"
                          >
                            ✓
                          </span>
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[var(--rv-rule)] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap gap-1.5">
                      {project.stack.map((tech) => (
                        <span
                          key={tech}
                          className="rounded border border-[var(--rv-rule)] bg-[var(--rv-paper)] px-2 py-0.5 font-mono text-[10px] text-[var(--rv-muted)] max-sm:text-xs"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-3 text-xs font-medium max-sm:text-sm">
                      <Link
                        href={`/projects/${project.id}`}
                        className="text-[var(--rv-accent)] hover:underline underline-offset-4"
                      >
                        Read case study →
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
          </div>
        </div>
      ))}
    </section>
  );
}
