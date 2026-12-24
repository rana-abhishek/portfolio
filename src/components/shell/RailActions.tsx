"use client";

import { CLIENT_PORTFOLIO_DATA as PORTFOLIO_DATA } from "@/data/portfolio-client";
import { trackEvent } from "@/lib/analytics";
import { useShell } from "./ShellContext";

export function RailActions() {
  const { copiedEmail, copyEmail, triggerCopilotPrompt } = useShell();
  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center gap-1.5 text-xs">
        <a
          href={PORTFOLIO_DATA.identity.github}
          target="_blank"
          rel="me noopener noreferrer"
          className="rounded border border-[var(--rv-rule)] bg-[var(--rv-surface)] px-2 py-1 font-mono text-[11px] text-[var(--rv-ink)] hover:border-[var(--rv-accent)]"
        >
          GitHub
        </a>
        <a
          href={PORTFOLIO_DATA.identity.linkedin}
          target="_blank"
          rel="me noopener noreferrer"
          className="rounded border border-[var(--rv-rule)] bg-[var(--rv-surface)] px-2 py-1 font-mono text-[11px] text-[var(--rv-ink)] hover:border-[var(--rv-accent)]"
        >
          LinkedIn
        </a>
        <button
          type="button"
          onClick={() => copyEmail(PORTFOLIO_DATA.identity.email, "profile_rail")}
          className="rounded border border-[var(--rv-rule)] bg-[var(--rv-surface)] px-2 py-1 font-mono text-[11px] text-[var(--rv-ink)] hover:border-[var(--rv-accent)] cursor-pointer"
        >
          {copiedEmail ? "Copied" : "Email"}
        </button>
      </div>

      <button
        type="button"
        onClick={() =>
          triggerCopilotPrompt("Summarize Abhishek's 8+ years career trajectory")
        }
        className="w-full border border-[var(--rv-accent)]/35 bg-[var(--rv-wash)] px-3 py-2 font-mono text-[11px] text-[var(--rv-accent)] hover:border-[var(--rv-accent)] transition cursor-pointer"
      >
        <span aria-hidden="true">✦</span> 30-sec AI Briefing
      </button>

      <a
        href="/resume.pdf"
        download="Abhishek-Rana-Resume.pdf"
        onClick={() => trackEvent("resume_downloaded", { source: "profile_rail" })}
        className="block w-full text-center py-1.5 text-[13px] text-[var(--rv-muted)] hover:text-[var(--rv-accent)] underline underline-offset-4 transition"
      >
        Download CV (PDF) ↓
      </a>
    </div>
  );
}
