"use client";

import { PORTFOLIO_DATA } from "@/data/portfolio";
import { trackEvent } from "@/lib/analytics";
import { RAIL_NAV } from "./nav";
import { useShell } from "./ShellContext";
import { ReadPercent } from "./ScrollProgress";

export function UtilityBar() {
  const { activeSection, setCmdOpen, copiedEmail } = useShell();
  const activeNavItem =
    RAIL_NAV.find((item) => item.id === activeSection) || RAIL_NAV[0];
  return (
    <>
      <div className="rv-no-print fixed inset-x-0 bottom-0 z-40 border-t border-[var(--rv-rule)] bg-[var(--rv-paper)]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-2 px-4 sm:px-8 lg:px-12 py-2 font-mono text-[10px] uppercase tracking-wider text-[var(--rv-muted)]">
          <div className="flex items-center gap-3">
            <span className="text-[var(--rv-ink)] font-medium">
              {PORTFOLIO_DATA.identity.name}
            </span>
            <span aria-hidden="true" className="hidden sm:inline">•</span>
            <span className="hidden sm:inline">
              Section {activeNavItem.num}: {activeNavItem.label}
            </span>
          </div>
          <div className="flex items-center gap-4">
            <ReadPercent />
            <span className="hidden sm:inline text-[var(--rv-emerald)]">
              SSE + GenUI: Ready
            </span>
            <a
              href="#contact"
              className="text-[var(--rv-ink)] hover:text-[var(--rv-accent)] hover:underline"
            >
              Get in Touch
            </a>
            <button
              type="button"
              onClick={() => {
                setCmdOpen(true);
                trackEvent("command_palette_opened", { source: "utility_bar" });
              }}
              className="text-[var(--rv-accent)] hover:underline cursor-pointer"
            >
              ⌘K Ask AI
            </button>
          </div>
        </div>
      </div>

      <span role="status" aria-live="polite" className="sr-only">
        {copiedEmail ? "Email copied to clipboard" : ""}
      </span>
    </>
  );
}
