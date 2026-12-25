"use client";

import { useShell } from "./ShellContext";

export function HeaderActions() {
  const { theme, toggleTheme } = useShell();
  return (
    <div className="rv-no-print flex items-center gap-2.5">
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === "paper" ? "Switch to dark theme" : "Switch to paper theme"}
        className="border border-[var(--rv-rule)] bg-[var(--rv-wash)] px-3 py-1.5 font-mono text-[11px] text-[var(--rv-ink)] max-sm:text-[13px] hover:border-[var(--rv-accent)] transition cursor-pointer"
      >
        <span aria-hidden="true">{theme === "paper" ? "◐" : "☀"}</span>{" "}
        {theme === "paper" ? "Dark" : "Paper"}
      </button>
    </div>
  );
}
