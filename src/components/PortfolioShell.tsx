import Link from "next/link";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { ShellProvider } from "@/components/shell/ShellContext";
import { HeaderActions } from "@/components/shell/HeaderActions";
import { MobileSectionNav, RailSectionNav } from "@/components/shell/SectionNav";
import { RailActions } from "@/components/shell/RailActions";
import { Hero } from "@/components/shell/Hero";
import { CopilotSlot } from "@/components/shell/CopilotSlot";
import { ResultsLedger } from "@/components/shell/ResultsLedger";
import { ProjectsSection } from "@/components/shell/ProjectsSection";
import { ContactSection } from "@/components/shell/ContactSection";
import { BackToTopRing } from "@/components/shell/ScrollProgress";
import { UtilityBar } from "@/components/shell/UtilityBar";
import { CommandPalette } from "@/components/shell/CommandPalette";

export function PortfolioShell() {
  return (
    <ShellProvider>
      <div className="min-h-screen bg-[var(--rv-paper)] text-[var(--rv-ink)]">
        {/* Skip link for accessibility */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-50 focus:rounded focus:bg-[var(--rv-wash)] focus:px-3 focus:py-2 focus:text-xs"
        >
          Skip to content
        </a>

        <div className="mx-auto max-w-[1380px] px-4 sm:px-8 lg:px-12">
          {/* Masthead */}
          <header className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-[var(--rv-ink)] py-7">
            <div className="flex items-baseline gap-3">
              <a
                href="#overview"
                className="text-[23px] font-semibold tracking-tight text-[var(--rv-ink)]"
              >
                {PORTFOLIO_DATA.identity.monogram}
                <span className="rv-serif ml-2.5 text-[17px] text-[var(--rv-muted)]">
                  / The AI Frontend Review
                </span>
              </a>
            </div>

            <div className="hidden md:block rv-kicker">
              AI Frontend / Real-Time SSE / Web Architecture
            </div>

            <HeaderActions />
          </header>

          <MobileSectionNav />

          {/* Two-Column Editorial Review Layout */}
          <div className="lg:grid lg:grid-cols-[240px_minmax(0,1fr)] lg:gap-12">
            {/* Sticky Left Editorial Rail */}
            <aside className="rv-no-print hidden lg:block border-r border-[var(--rv-rule)] py-7 pr-6">
              <div className="sticky top-7 flex max-h-[calc(100svh-var(--rv-utility-height)-2.5rem)] flex-col overflow-y-auto px-1">
                <div className="rv-kicker">Professional Profile</div>
                <a
                  href="#overview"
                  className="rv-serif mt-2.5 block text-4xl leading-[1.08] text-[var(--rv-ink)]"
                >
                  {PORTFOLIO_DATA.identity.name}.
                </a>
                <div className="mt-2.5 text-sm leading-relaxed text-[var(--rv-muted)]">
                  <div>{PORTFOLIO_DATA.identity.title}</div>
                  <div>{PORTFOLIO_DATA.identity.yearsExperience}+ Years Experience</div>
                  <div>{PORTFOLIO_DATA.identity.location}</div>
                </div>

                <RailSectionNav />

                <RailActions />
              </div>
            </aside>

            {/* Main Technical Review Column */}
            <main id="main" className="min-w-0 py-8 lg:py-10">
              {/* 00 Overview / Hero */}
              <Hero />

              <CopilotSlot />

              {/* 03 What this looks like in practice */}
              <section
                id="practice"
                className="py-12 border-t border-[var(--rv-rule)] scroll-mt-8"
              >
                <div className="rv-kicker text-[var(--rv-accent)]">
                  02 • ENGINEERING PHILOSOPHY
                </div>
                <h2 className="rv-serif mt-2 text-3xl text-[var(--rv-ink)]">
                  What this looks like in practice.
                </h2>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  {PORTFOLIO_DATA.practicePillars.map((pillar) => (
                    <div
                      key={pillar.title}
                      className="rounded-xl border border-[var(--rv-rule)] bg-[var(--rv-surface)] p-5"
                    >
                      <h3 className="rv-serif text-xl text-[var(--rv-ink)]">
                        {pillar.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--rv-muted)]">
                        {pillar.body}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-6 rv-callout">
                  <div className="rv-kicker text-[var(--rv-accent)]">
                    When to bring me in
                  </div>
                  <ul className="mt-3 space-y-2 text-sm text-[var(--rv-ink)]">
                    {PORTFOLIO_DATA.whenToBringMeIn.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <span className="font-mono text-[var(--rv-accent)] mt-0.5">
                          —
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              {/* 04 The Trajectory */}
              <section
                id="experience"
                className="py-12 border-t border-[var(--rv-rule)] scroll-mt-8"
              >
                <div className="rv-kicker text-[var(--rv-accent)]">
                  03 • EXPERIENCE &amp; PROGRESSION
                </div>
                <h2 className="rv-serif mt-2 text-3xl text-[var(--rv-ink)]">
                  The trajectory.
                </h2>

                <div className="mt-6 space-y-4">
                  {PORTFOLIO_DATA.experience.map((exp) => (
                    <article
                      key={exp.id}
                      className="rounded-xl border border-[var(--rv-rule)] bg-[var(--rv-surface)] p-5 sm:p-6"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs text-[var(--rv-accent)]">
                          {exp.era}
                        </span>
                        <span className="font-mono text-xs text-[var(--rv-muted)]">
                          {exp.period}
                        </span>
                      </div>
                      <h3 className="rv-serif mt-1.5 text-2xl text-[var(--rv-ink)]">
                        {exp.role}
                      </h3>
                      <div className="text-xs text-[var(--rv-muted)] mt-0.5">
                        {exp.company} • {exp.location}
                      </div>
                      <p className="mt-3 text-sm text-[var(--rv-muted)] leading-relaxed">
                        {exp.summary}
                      </p>
                      <ul className="mt-3 space-y-1.5">
                        {exp.highlights.map((h) => (
                          <li
                            key={h}
                            className="flex items-start gap-2 text-xs text-[var(--rv-ink)]"
                          >
                            <span aria-hidden="true" className="text-[var(--rv-accent)] mt-0.5">•</span>
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {exp.stack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded border border-[var(--rv-rule)] bg-[var(--rv-paper)] px-2 py-0.5 font-mono text-[11px] text-[var(--rv-muted)]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </article>
                    ))}

                    <div className="rounded-xl border border-[var(--rv-rule)] bg-[var(--rv-surface)] p-5 sm:p-6">
                      <div className="rv-kicker text-[var(--rv-accent)]">
                        Education
                      </div>
                      <h3 className="rv-serif mt-1.5 text-xl text-[var(--rv-ink)]">
                        {PORTFOLIO_DATA.identity.education.degree}
                      </h3>
                      <div className="mt-1 text-xs text-[var(--rv-muted)]">
                        {PORTFOLIO_DATA.identity.education.institution} •{" "}
                        {PORTFOLIO_DATA.identity.education.location}
                      </div>
                    </div>
                </div>
              </section>

              <ResultsLedger />

              <ProjectsSection />

              {/* 07 Core Stack */}
              <section
                id="stack"
                className="py-12 border-t border-[var(--rv-rule)] scroll-mt-8"
              >
                <div className="rv-kicker text-[var(--rv-accent)]">
                  06 • TECHNICAL CAPABILITIES
                </div>
                <h2 className="rv-serif mt-2 text-3xl text-[var(--rv-ink)]">
                  What I run in production.
                </h2>

                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  {PORTFOLIO_DATA.skillGroups.map((grp) => (
                    <div
                      key={grp.group}
                      className="rounded-xl border border-[var(--rv-rule)] bg-[var(--rv-surface)] p-5"
                    >
                      <h3 className="rv-serif text-xl text-[var(--rv-ink)]">
                        {grp.group}
                      </h3>
                      <p className="mt-1 text-xs text-[var(--rv-muted)]">
                        {grp.focus}
                      </p>
                      <div className="mt-4 space-y-3.5">
                        {grp.skills.map((skill) => (
                          <div key={skill.name}>
                            <div className="flex items-center justify-between text-xs text-[var(--rv-ink)]">
                              <span>{skill.name}</span>
                              <span className="font-mono text-[11px] text-[var(--rv-accent)]">
                                {skill.years}
                              </span>
                            </div>
                            <div className="mt-1.5 h-2 w-full rounded-full bg-[var(--rv-rule)] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[var(--rv-accent)]"
                                style={{ width: `${skill.level}%` }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <ContactSection />

              <footer className="border-t-2 border-[var(--rv-ink)] py-7 flex flex-col sm:flex-row items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-[var(--rv-muted)]">
                <span>
                  Next.js App Router • React 19 • SSE Generative UI •{" "}
                  {PORTFOLIO_DATA.identity.name}
                </span>
                <span>
                  <Link href="/lab" className="underline underline-offset-4 hover:text-[var(--rv-accent)]">
                    AI UX lab
                  </Link>{" "}
                  • {PORTFOLIO_DATA.identity.resumeNote}
                </span>
              </footer>
            </main>
          </div>
        </div>

        <BackToTopRing />
        <UtilityBar />
        <CommandPalette />
      </div>
    </ShellProvider>
  );
}
