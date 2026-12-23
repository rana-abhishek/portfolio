"use client";

import { trackEvent } from "@/lib/analytics";
import { useShell } from "./ShellContext";

export function HeaderActions() {
  const { theme, toggleTheme, setCmdOpen } = useShell();
  return (
    <div className="rv-no-print flex items-center gap-2.5">
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === "paper" ? "Switch to dark theme" : "Switch to paper theme"}
        className="border border-[var(--rv-rule)] bg-[var(--rv-wash)] px-3 py-1.5 font-mono text-[11px] text-[var(--rv-ink)] hover:border-[var(--rv-accent)] transition cursor-pointer"
      >
        <span aria-hidden="true">{theme === "paper" ? "◐" : "☀"}</span>{" "}
        {theme === "paper" ? "Dark" : "Paper"}
      </button>
      <button
        type="button"
        onClick={() => {
          setCmdOpen(true);
          trackEvent("command_palette_opened", { source: "header" });
        }}
        className="inline-flex items-center gap-2 border border-[var(--rv-accent)]/40 bg-[var(--rv-wash)] px-3 py-1.5 font-mono text-[11px] text-[var(--rv-accent)] hover:opacity-90 transition cursor-pointer"
      >
        <span><span aria-hidden="true">✦</span> Ask AI</span>
        <kbd className="border border-[var(--rv-rule)] bg-[var(--rv-paper)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--rv-muted)]">
          ⌘K
        </kbd>
      </button>
    </div>
  );
}
