"use client";

import { useState } from "react";
import { PORTFOLIO_DATA, type AudienceLens } from "@/data/portfolio";
import { NeuralCanvas } from "@/components/NeuralCanvas";
import { trackEvent } from "@/lib/analytics";

export function Hero() {
  const [lens, setLens] = useState<AudienceLens>("recruiter");
  const activeLens = PORTFOLIO_DATA.lenses[lens];

  return (
    <section
      id="overview"
      className="relative overflow-hidden border-b border-[var(--rv-rule)] pb-12 pt-2 scroll-mt-8"
    >
      <NeuralCanvas />
      <div className="relative">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 border border-[var(--rv-emerald)]/35 bg-[var(--rv-emerald-soft)] px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-[var(--rv-emerald)]">
            <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--rv-emerald)] animate-pulse" />
            {PORTFOLIO_DATA.identity.availability}
          </div>

          <div className="rv-no-print inline-flex flex-wrap items-center gap-1 border border-[var(--rv-rule)] bg-[var(--rv-wash)] p-1">
            <span className="px-2 font-mono text-[10px] uppercase text-[var(--rv-muted)]">
              Lens:
            </span>
            {(["recruiter", "architect", "founder"] as AudienceLens[]).map(
              (key) => (
                <button
                  key={key}
                  type="button"
                  aria-pressed={lens === key}
                  onClick={() => {
                    setLens(key);
                    trackEvent("lens_switched", { lens: key });
                  }}
                  className={`min-h-[44px] sm:min-h-0 px-2.5 py-2 sm:py-1 font-mono text-[11px] transition cursor-pointer ${
                    lens === key
                      ? "bg-[var(--rv-accent)] text-[var(--rv-on-accent)]"
                      : "text-[var(--rv-muted)] hover:text-[var(--rv-ink)]"
                  }`}
                >
                  {PORTFOLIO_DATA.lenses[key].label}
                </button>
              )
            )}
          </div>
        </div>

        <div className="mt-7 max-w-3xl">
          <div className="rv-kicker text-[var(--rv-accent)] text-balance">
            00 • {PORTFOLIO_DATA.identity.name} • {activeLens.badge}
          </div>
          <h1 className="rv-serif mt-3 text-[clamp(40px,5vw,64px)] leading-[1.12] text-[var(--rv-ink)]">
            <span className="sr-only">
              {PORTFOLIO_DATA.identity.name} —{" "}
            </span>
            {activeLens.headline}
          </h1>
          <p className="mt-5 text-[16px] leading-[1.8] text-[var(--rv-muted)]">
            {activeLens.subheadline}
          </p>
        </div>

        <div className="rv-no-print mt-7 flex flex-wrap items-center gap-3">
          <a
            href="#copilot"
            className="bg-[var(--rv-accent)] px-5 py-2.5 font-mono text-xs text-[var(--rv-on-accent)] hover:opacity-90 transition"
          >
            Ask AI Copilot →
          </a>
          <a
            href="#ai-lab"
            className="border border-[var(--rv-rule)] bg-[var(--rv-wash)] px-5 py-2.5 font-mono text-xs text-[var(--rv-ink)] hover:border-[var(--rv-accent)] transition"
          >
            Run 60fps Streaming Lab
          </a>
          <a
            href="#contact"
            className="border border-[var(--rv-accent)]/40 bg-[var(--rv-paper)] px-5 py-2.5 font-mono text-xs text-[var(--rv-accent)] hover:bg-[var(--rv-wash)] transition"
          >
            Let&apos;s Build / Grab Coffee →
          </a>
        </div>

        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {activeLens.metrics.map((m) => (
            <div
              key={m.label}
              className="border-t border-[var(--rv-rule)] pt-4"
            >
              <div className="rv-kicker">{m.label}</div>
              <div className="rv-serif mt-1.5 text-[30px] leading-tight text-[var(--rv-accent)]">
                {m.value}
              </div>
              <div className="mt-1.5 text-xs text-[var(--rv-muted)] leading-relaxed">
                {m.detail}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
