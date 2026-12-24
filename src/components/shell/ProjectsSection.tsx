"use client";

import { useState } from "react";
import { CLIENT_PORTFOLIO_DATA as PORTFOLIO_DATA } from "@/data/portfolio-client";
import { trackEvent } from "@/lib/analytics";
import { useShell } from "./ShellContext";

export function ProjectsSection() {
  const { triggerCopilotPrompt } = useShell();
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [expandedProject, setExpandedProject] = useState<string | null>(
    PORTFOLIO_DATA.projects[0].id,
  );
  const filteredProjects =
    categoryFilter === "All"
      ? PORTFOLIO_DATA.projects
      : PORTFOLIO_DATA.projects.filter((p) => p.category === categoryFilter);

  return (
    <section
      id="projects"
      className="py-12 border-t border-[var(--rv-rule)] scroll-mt-8"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <div className="rv-kicker text-[var(--rv-accent)]">
            02 • PRODUCTION CASE STUDIES
          </div>
          <h2 className="rv-serif mt-2 text-3xl text-[var(--rv-ink)]">
            What the arc produced.
          </h2>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            "All",
            "Real-Time SSE & Geo",
            "AI Platform UX",
            "Design Systems & Infra",
          ].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategoryFilter(cat);
                trackEvent("project_category_filtered", { category: cat });
              }}
              className={`rounded-full px-3 py-1 text-xs font-medium border transition cursor-pointer ${
                categoryFilter === cat
                  ? "border-[var(--rv-accent)] bg-[var(--rv-wash)] text-[var(--rv-accent)]"
                  : "border-[var(--rv-rule)] bg-[var(--rv-surface)] text-[var(--rv-muted)] hover:text-[var(--rv-ink)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {filteredProjects.map((project) => {
          const isOpen = expandedProject === project.id;
          return (
            <article
              key={project.id}
              className="rounded-xl border border-[var(--rv-rule)] bg-[var(--rv-surface)] p-5 flex flex-col justify-between transition hover:border-[var(--rv-accent)]/60"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded border border-[var(--rv-accent)]/30 bg-[var(--rv-accent-soft)] px-2 py-0.5 font-mono text-[11px] text-[var(--rv-accent)]">
                    {project.category}
                  </span>
                  <span className="font-mono text-xs text-[var(--rv-muted)]">
                    {project.timeframe}
                  </span>
                </div>

                <h3 className="rv-serif mt-3 text-xl text-[var(--rv-ink)]">
                  {project.title}
                </h3>
                <p className="mt-2 text-sm text-[var(--rv-muted)] leading-relaxed">
                  {project.tagline}
                </p>

                <div className="mt-4 space-y-1.5">
                  {project.impact.map((item) => (
                    <div
                      key={item}
                      className="flex items-start gap-2 text-xs text-[var(--rv-ink)]"
                    >
                      <span aria-hidden="true" className="text-[var(--rv-emerald)] mt-0.5">
                        ✓
                      </span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>

                <div
                  id={`project-arch-${project.id}`}
                  aria-hidden={!isOpen}
                  inert={!isOpen || undefined}
                  className={`grid transition-[grid-template-rows,opacity,margin] duration-200 ease-out motion-reduce:transition-none ${
                    isOpen
                      ? "mt-4 grid-rows-[1fr] opacity-100"
                      : "mt-0 grid-rows-[0fr] opacity-0"
                  }`}
                >
                  <div className="overflow-hidden">
                    <div className="rounded-lg border border-[var(--rv-rule)] bg-[var(--rv-paper)] p-4 space-y-3">
                      <div className="text-xs text-[var(--rv-muted)]">
                        <span className="font-mono text-[var(--rv-accent)]">
                          Problem:{" "}
                        </span>
                        {project.problem}
                      </div>
                      <div className="text-xs text-[var(--rv-muted)]">
                        <span className="font-mono text-[var(--rv-emerald)]">
                          Solution:{" "}
                        </span>
                        {project.solution}
                      </div>
                      <div className="grid gap-2 sm:grid-cols-2 pt-1">
                        {project.architectureNodes.map((node) => (
                          <div
                            key={node.step}
                            className="rounded border border-[var(--rv-rule)] bg-[var(--rv-surface)] p-2"
                          >
                            <div className="font-mono text-[11px] text-[var(--rv-accent)]">
                              {node.step}
                            </div>
                            <div className="text-[11px] text-[var(--rv-muted)]">
                              {node.detail}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-[var(--rv-rule)] flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {project.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded border border-[var(--rv-rule)] bg-[var(--rv-paper)] px-2 py-0.5 font-mono text-[10px] text-[var(--rv-muted)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-3 text-xs font-medium">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`project-arch-${project.id}`}
                    onClick={() => {
                      const next = isOpen ? null : project.id;
                      setExpandedProject(next);
                      if (next) {
                        trackEvent("project_architecture_expanded", {
                          projectId: project.id,
                          category: project.category,
                        });
                      }
                    }}
                    className="text-[var(--rv-muted)] hover:text-[var(--rv-ink)] cursor-pointer"
                  >
                    {isOpen ? "Hide architecture" : "Architecture"}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      triggerCopilotPrompt(
                        `Explain the architecture and tradeoffs of ${project.title}`
                      )
                    }
                    className="text-[var(--rv-accent)] hover:underline cursor-pointer"
                  >
                    Ask AI →
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
