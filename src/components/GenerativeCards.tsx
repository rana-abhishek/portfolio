"use client";

import type { GenerativeCard } from "@/lib/ai-engine";

export function GenerativeCards({
  cards,
  onAskFollowUp,
}: {
  cards: GenerativeCard[];
  onAskFollowUp?: (prompt: string) => void;
}) {
  if (cards.length === 0) return null;

  return (
    <div className="mt-4 space-y-3">
      {cards.map((card, idx) => {
        if (card.type === "projects") {
          return (
            <div key={idx} className="grid gap-3 sm:grid-cols-2">
              {card.items.map((proj) => (
                <div
                  key={proj.id}
                  className="rounded-lg border border-[var(--rv-rule)] bg-[var(--rv-paper)] p-3.5 transition hover:border-[var(--rv-accent)]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded border border-[var(--rv-accent)]/30 bg-[var(--rv-accent-soft)] px-2 py-0.5 font-mono text-[10px] text-[var(--rv-accent)]">
                      {proj.category}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--rv-muted)]">
                      {proj.timeframe}
                    </span>
                  </div>
                  <h3 className="rv-serif mt-2 text-base font-normal text-[var(--rv-ink)]">
                    {proj.title}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--rv-muted)] leading-relaxed">
                    {proj.tagline}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    {proj.stack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-[var(--rv-rule)] bg-[var(--rv-surface)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--rv-muted)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  {onAskFollowUp && (
                    <button
                      type="button"
                      onClick={() =>
                        onAskFollowUp(`Explain the architecture of ${proj.title}`)
                      }
                      className="mt-3 text-xs font-medium text-[var(--rv-accent)] hover:underline transition cursor-pointer"
                    >
                      Inspect architecture →
                    </button>
                  )}
                </div>
              ))}
            </div>
          );
        }

        if (card.type === "architecture") {
          return (
            <div
              key={idx}
              className="rounded-lg border border-[var(--rv-accent)]/35 bg-[var(--rv-paper)] p-4"
            >
              <div className="flex items-center justify-between">
                <span className="rv-kicker text-[var(--rv-accent)]">
                  Generative UI <span aria-hidden="true">•</span> Architecture Blueprint
                </span>
                <span className="font-mono text-[11px] text-[var(--rv-emerald)]">
                  4-Stage Pipeline
                </span>
              </div>
              <h3 className="rv-serif mt-1 text-base text-[var(--rv-ink)]">
                {card.title}
              </h3>
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {card.nodes.map((node) => (
                  <div
                    key={node.step}
                    className="rounded border border-[var(--rv-rule)] bg-[var(--rv-surface)] p-2.5"
                  >
                    <div className="font-mono text-xs font-semibold text-[var(--rv-accent)]">
                      {node.step}
                    </div>
                    <div className="mt-1 text-xs text-[var(--rv-muted)]">
                      {node.detail}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        }

        if (card.type === "timeline") {
          return (
            <div
              key={idx}
              className="rounded-lg border border-[var(--rv-rule)] bg-[var(--rv-paper)] p-3.5 space-y-2.5"
            >
              <div className="rv-kicker text-[var(--rv-accent)]">
                7-Year Career Progression
              </div>
              {card.items.map((exp) => (
                <div
                  key={exp.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 border-l-2 border-[var(--rv-accent)]/50 pl-3 py-0.5"
                >
                  <div>
                    <div className="text-xs font-semibold text-[var(--rv-ink)]">
                      {exp.role}
                    </div>
                    <div className="text-[11px] text-[var(--rv-muted)]">
                      {exp.era}
                    </div>
                  </div>
                  <span className="font-mono text-[11px] text-[var(--rv-accent)] shrink-0">
                    {exp.period}
                  </span>
                </div>
              ))}
            </div>
          );
        }

        if (card.type === "skills") {
          return (
            <div key={idx} className="grid gap-3 sm:grid-cols-2">
              {card.groups.map((grp) => (
                <div
                  key={grp.group}
                  className="rounded-lg border border-[var(--rv-rule)] bg-[var(--rv-paper)] p-3.5"
                >
                  <div className="text-xs font-semibold text-[var(--rv-ink)]">
                    {grp.group}
                  </div>
                  <div className="mt-2.5 space-y-2">
                    {grp.skills.map((s) => (
                      <div key={s.name}>
                        <div className="flex justify-between text-[11px] text-[var(--rv-muted)]">
                          <span>{s.name}</span>
                          <span className="font-mono text-[var(--rv-accent)]">
                            {s.years}
                          </span>
                        </div>
                        <div className="mt-1 h-1.5 w-full rounded-full bg-[var(--rv-rule)] overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[var(--rv-accent)]"
                            style={{ width: `${s.level}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          );
        }

        if (card.type === "role_fit") {
          return (
            <div
              key={idx}
              className="rounded-lg border border-[var(--rv-emerald)]/40 bg-[var(--rv-emerald-soft)] p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="rv-kicker text-[var(--rv-emerald)]">
                    AI Role-Fit Scorecard
                  </div>
                  <div className="rv-serif text-base text-[var(--rv-ink)] mt-0.5">
                    Alignment Analysis
                  </div>
                </div>
                <div className="rounded border border-[var(--rv-emerald)]/40 bg-[var(--rv-surface)] px-3 py-1 font-mono text-base font-bold text-[var(--rv-emerald)]">
                  {card.score}% Match
                </div>
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {card.matchedSkills.map((skill) => (
                  <span
                    key={skill}
                    className="rounded-full border border-[var(--rv-emerald)]/30 bg-[var(--rv-surface)] px-2.5 py-0.5 text-[11px] text-[var(--rv-ink)]"
                  >
                    <span aria-hidden="true">✓</span> {skill}
                  </span>
                ))}
              </div>

              <div className="mt-3 space-y-1">
                {card.gapsOrNotes.map((note, nIdx) => (
                  <p key={nIdx} className="text-xs text-[var(--rv-muted)]">
                    <span className="font-mono text-[var(--rv-accent)]">Note: </span>
                    {note}
                  </p>
                ))}
              </div>
            </div>
          );
        }

        return null;
      })}
    </div>
  );
}
