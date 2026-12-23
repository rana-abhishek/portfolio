"use client";

import { useState } from "react";
import { PORTFOLIO_DATA } from "@/data/portfolio";
import { trackEvent } from "@/lib/analytics";

export function ResultsLedger() {
  const [activeResultArea, setActiveResultArea] = useState<string>(
    PORTFOLIO_DATA.resultsByArea[0].id,
  );
  const currentResultArea =
    PORTFOLIO_DATA.resultsByArea.find((a) => a.id === activeResultArea) ||
    PORTFOLIO_DATA.resultsByArea[0];

  return (
    <section
      id="impact"
      className="py-12 border-t border-[var(--rv-rule)] scroll-mt-8"
    >
      <div className="rv-kicker text-[var(--rv-accent)]">
        05 • IMPACT LEDGER
      </div>
      <h2 className="rv-serif mt-2 text-3xl text-[var(--rv-ink)]">
        Results by area.
      </h2>

      <div
        role="group"
        aria-label="Result areas"
        className="mt-5 flex flex-wrap gap-2"
      >
        {PORTFOLIO_DATA.resultsByArea.map((area) => (
          <button
            key={area.id}
            type="button"
            aria-pressed={activeResultArea === area.id}
            onClick={() => {
              setActiveResultArea(area.id);
              trackEvent("result_area_selected", { areaId: area.id });
            }}
            className={`rounded-lg border px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
              activeResultArea === area.id
                ? "border-[var(--rv-accent)] bg-[var(--rv-wash)] text-[var(--rv-accent)]"
                : "border-[var(--rv-rule)] bg-[var(--rv-surface)] text-[var(--rv-muted)] hover:text-[var(--rv-ink)]"
            }`}
          >
            {area.label}
          </button>
        ))}
      </div>

      <div className="mt-5 rounded-xl border border-[var(--rv-rule)] bg-[var(--rv-surface)] p-5">
        <h3 className="rv-serif text-xl text-[var(--rv-ink)] mb-4">
          {currentResultArea.label}
        </h3>
        <ul className="divide-y divide-[var(--rv-rule)]">
          {currentResultArea.records.map((rec) => (
            <li
              key={rec.detail}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-3 text-sm"
            >
              <div className="text-[var(--rv-muted)]">
                <strong className="font-mono font-normal text-base text-[var(--rv-ink)] mr-2">
                  {rec.metric}
                </strong>
                {rec.detail}
              </div>
              <span className="font-mono text-xs text-[var(--rv-accent)] shrink-0">
                {rec.project}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
