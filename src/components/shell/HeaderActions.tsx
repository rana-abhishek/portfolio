"use client";

import Link from "next/link";
import { trackEvent } from "@/lib/analytics";
import { useShell } from "./ShellContext";

export function HeaderActions() {
  const { theme, toggleTheme } = useShell();
  return (
    <div className="rv-no-print flex items-center gap-1.5 sm:gap-2.5">
      <Link
        href="/writing"
        onClick={() => trackEvent("writing_link_clicked", { placement: "masthead" })}
        className="border border-[var(--rv-rule)] px-1.5 sm:px-3 py-1.5 font-mono text-[11px] text-[var(--rv-ink)] max-sm:text-[13px] hover:border-[var(--rv-accent)] transition"
      >
        Writing
      </Link>
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === "paper" ? "Switch to dark theme" : "Switch to paper theme"}
        className="border border-[var(--rv-rule)] bg-[var(--rv-wash)] px-1.5 sm:px-3 py-1.5 font-mono text-[11px] text-[var(--rv-ink)] max-sm:text-[13px] hover:border-[var(--rv-accent)] transition cursor-pointer"
      >
        <span aria-hidden="true">{theme === "paper" ? "◐" : "☀"}</span>{" "}
        {theme === "paper" ? "Dark" : "Paper"}
      </button>
    </div>
  );
}
