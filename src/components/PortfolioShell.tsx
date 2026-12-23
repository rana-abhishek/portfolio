"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { PORTFOLIO_DATA, type AudienceLens } from "@/data/portfolio";
import { NeuralCanvas } from "@/components/NeuralCanvas";
import { AiCopilot, type AiCopilotHandle } from "@/components/AiCopilot";
import { AiUxLab } from "@/components/AiUxLab";
import { trackEvent } from "@/lib/analytics";

const RAIL_NAV = [
  { num: "00", label: "Overview", id: "overview" },
  { num: "01", label: "AI Copilot & GenUI", id: "copilot" },
  { num: "02", label: "AI Frontend UX Lab", id: "ai-lab" },
  { num: "03", label: "What this looks like in practice", id: "practice" },
  { num: "04", label: "The trajectory.", id: "experience" },
  { num: "05", label: "Results by area", id: "impact" },
  { num: "06", label: "What the arc produced.", id: "projects" },
  { num: "07", label: "What I run in production.", id: "stack" },
  { num: "08", label: "Let's build together.", id: "contact" },
];

/* Scroll progress store: rAF-throttled, isolated from PortfolioShell renders. */
const scrollStore = (() => {
  let pct = 0;
  let frame = 0;
  const listeners = new Set<() => void>();
  const compute = () => {
    frame = 0;
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    const next =
      max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 0;
    if (next !== pct) {
      pct = next;
      listeners.forEach((l) => l());
    }
  };
  const onScroll = () => {
    if (!frame) frame = requestAnimationFrame(compute);
  };
  return {
    subscribe(l: () => void) {
      if (listeners.size === 0) {
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("resize", onScroll);
        compute();
      }
      listeners.add(l);
      return () => {
        listeners.delete(l);
        if (listeners.size === 0) {
          window.removeEventListener("scroll", onScroll);
          window.removeEventListener("resize", onScroll);
          if (frame) cancelAnimationFrame(frame);
          frame = 0;
        }
      };
    },
    getSnapshot: () => pct,
  };
})();

function useScrollPct() {
  return useSyncExternalStore(scrollStore.subscribe, scrollStore.getSnapshot, () => 0);
}

function ReadPercent() {
  return <span>Read: {useScrollPct()}%</span>;
}

function BackToTopRing() {
  const scrollPct = useScrollPct();
  if (scrollPct <= 8) return null;
  return (
    <button
      type="button"
      aria-label="Back to top"
      onClick={() =>
        window.scrollTo({
          top: 0,
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)")
            .matches
            ? "auto"
            : "smooth",
        })
      }
      className="rv-no-print fixed right-5 bottom-14 z-40 grid h-10 w-10 place-items-center rounded-full bg-[var(--rv-paper)] text-[var(--rv-ink)] shadow-sm hover:bg-[var(--rv-wash)] hover:text-[var(--rv-accent)] transition cursor-pointer"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 40 40"
        className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
      >
        <circle cx="20" cy="20" r="18" fill="none" stroke="var(--rv-rule)" strokeWidth="2" />
        <circle
          cx="20"
          cy="20"
          r="18"
          fill="none"
          stroke="var(--rv-accent)"
          strokeWidth="2"
          strokeDasharray={113.1}
          strokeDashoffset={113.1 - (113.1 * scrollPct) / 100}
        />
      </svg>
      <span className="font-mono text-xs leading-none">↑</span>
    </button>
  );
}

export function PortfolioShell() {
  const [theme, setTheme] = useState<"paper" | "dark">("paper");
  const [activeSection, setActiveSection] = useState<string>("overview");
  const [lens, setLens] = useState<AudienceLens>("recruiter");
  const [activeResultArea, setActiveResultArea] = useState<string>(
    PORTFOLIO_DATA.resultsByArea[0].id
  );
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [expandedProject, setExpandedProject] = useState<string | null>(
    PORTFOLIO_DATA.projects[0].id
  );
  const copilotRef = useRef<AiCopilotHandle>(null);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [cmdQuery, setCmdQuery] = useState("");
  const cmdDialogRef = useRef<HTMLDivElement>(null);
  const skipFocusRestoreRef = useRef(false);
  const cmdInputRef = useRef<HTMLInputElement>(null);
  const cmdOpenerRef = useRef<HTMLElement | null>(null);
  const cmdOpenRef = useRef(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [contactTopic, setContactTopic] = useState<"project" | "coffee" | "hiring">("project");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactSending, setContactSending] = useState(false);
  const [contactError, setContactError] = useState<string | null>(null);
  const [contactResult, setContactResult] = useState<{
    confirmation: string;
    mailtoUrl: string;
    delivered?: boolean;
  } | null>(null);

  const activeLens = PORTFOLIO_DATA.lenses[lens];
  const activeNavItem =
    RAIL_NAV.find((item) => item.id === activeSection) || RAIL_NAV[0];
  const currentResultArea =
    PORTFOLIO_DATA.resultsByArea.find((a) => a.id === activeResultArea) ||
    PORTFOLIO_DATA.resultsByArea[0];

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Track the last focused element while the palette is closed so focus can be restored to it.
  useEffect(() => {
    cmdOpenRef.current = cmdOpen;
  }, [cmdOpen]);
  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      if (!cmdOpenRef.current && e.target instanceof HTMLElement) {
        cmdOpenerRef.current = e.target;
      }
    };
    document.addEventListener("focusin", onFocusIn);
    return () => document.removeEventListener("focusin", onFocusIn);
  }, []);

  // Command Palette: trap Tab focus inside the dialog and restore focus on close.
  useEffect(() => {
    if (!cmdOpen) return;
    skipFocusRestoreRef.current = false;
    // The input is focused below; the opener was tracked via focusin before the palette opened.
    const previouslyFocused = cmdOpenerRef.current;
    cmdInputRef.current?.focus({ preventScroll: true });
    const onTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const dialog = cmdDialogRef.current;
      if (!dialog) return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      );
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (!dialog.contains(active)) {
        e.preventDefault();
        first.focus();
      } else if (e.shiftKey && active === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onTab);
    return () => {
      document.removeEventListener("keydown", onTab);
      // Restore focus only on dismissal; navigation/prompt actions move the user elsewhere.
      if (skipFocusRestoreRef.current) {
        skipFocusRestoreRef.current = false;
      } else if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [cmdOpen]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!cmdOpen) {
          trackEvent("command_palette_opened", { source: "keyboard_shortcut" });
        }
        setCmdOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setCmdOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cmdOpen]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0.05 }
    );

    for (const item of RAIL_NAV) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, []);

  const triggerCopilotPrompt = (prompt: string) => {
    skipFocusRestoreRef.current = true;
    setCmdOpen(false);
    document.getElementById("copilot")?.scrollIntoView({ behavior: "smooth" });
    copilotRef.current?.submitPrompt(prompt);
  };

  const filteredProjects =
    categoryFilter === "All"
      ? PORTFOLIO_DATA.projects
      : PORTFOLIO_DATA.projects.filter((p) => p.category === categoryFilter);

  const topicDrafts = {
    project: {
      label: "Build a Project",
      blurb:
        "Have an AI product, interactive web app, or frontend architecture challenge you want to bring to life? Tell me a bit about what you're building.",
      draft:
        "Hi Abhishek — I have a project idea I'd love to build together. Would you be open to a quick 20-minute chat this week to talk through scope and architecture?",
    },
    coffee: {
      label: "Grab a Coffee",
      blurb:
        "In Gurugram / Delhi or up for a virtual coffee? I'm always happy to meet builders, trade notes on AI UX, or talk shop.",
      draft:
        "Hey Abhishek — would love to grab a coffee (virtual or around Gurugram/Delhi) and swap notes on AI interfaces, React, and frontend engineering.",
    },
    hiring: {
      label: "Hiring / Role",
      blurb:
        "Looking for a Senior or Staff AI Frontend Engineer to lead frontend delivery? Let's connect.",
      draft:
        "Hi Abhishek — we're hiring for a Senior/Staff AI Frontend role and were impressed by your work on real-time SSE systems and AI dashboards. Are you free for an intro call?",
    },
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError(null);
    setContactSending(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: contactName,
          email: contactEmail,
          topic: contactTopic,
          message: contactMessage,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setContactError(data.error || "Something went wrong. Please try again.");
      } else {
        setContactResult({
          confirmation: data.confirmation,
          mailtoUrl: data.mailtoUrl,
          delivered: Boolean(data.delivered),
        });
        trackEvent("contact_submitted", {
          topic: contactTopic,
          delivered: Boolean(data.delivered),
        });
      }
    } catch {
      setContactError("Could not reach the server. You can email me directly below.");
    } finally {
      setContactSending(false);
    }
  };

  return (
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

          <div className="rv-no-print flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                const next = theme === "paper" ? "dark" : "paper";
                setTheme(next);
                trackEvent("theme_toggled", { theme: next });
              }}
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
        </header>

        {/* Mobile Quick Section Strip */}
        <nav
          aria-label="Mobile section index"
          className="lg:hidden rv-no-scrollbar flex gap-2 overflow-x-auto border-b border-[var(--rv-rule)] px-1 py-3 text-xs"
        >
          {RAIL_NAV.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`shrink-0 rounded-full border px-3 py-1 font-mono text-[11px] transition ${
                activeSection === item.id
                  ? "border-[var(--rv-accent)] bg-[var(--rv-wash)] text-[var(--rv-accent)]"
                  : "border-[var(--rv-rule)] text-[var(--rv-muted)]"
              }`}
            >
              {item.num} {item.label}
            </a>
          ))}
        </nav>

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

              <nav
                aria-label="Section index"
                className="my-5 flex flex-col gap-2.5 border-y border-[var(--rv-rule)] py-4 text-[13px]"
              >
                {RAIL_NAV.map((item) => {
                  const isActive = activeSection === item.id;
                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      aria-current={isActive ? "location" : undefined}
                      className="grid grid-cols-[24px_1fr] items-baseline gap-2 leading-snug transition"
                    >
                      <span className="font-mono text-[11px] text-[var(--rv-accent)]">
                        {item.num}
                      </span>
                      <span
                        className={
                          isActive
                            ? "font-medium text-[var(--rv-accent)]"
                            : "text-[var(--rv-muted)] hover:text-[var(--rv-ink)]"
                        }
                      >
                        {item.label}
                      </span>
                    </a>
                  );
                })}
              </nav>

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
                    onClick={() => {
                      navigator.clipboard?.writeText(PORTFOLIO_DATA.identity.email);
                      setCopiedEmail(true);
                      setTimeout(() => setCopiedEmail(false), 2000);
                      trackEvent("email_copied", { source: "profile_rail" });
                    }}
                    className="rounded border border-[var(--rv-rule)] bg-[var(--rv-surface)] px-2 py-1 font-mono text-[11px] text-[var(--rv-ink)] hover:border-[var(--rv-accent)] cursor-pointer"
                  >
                    {copiedEmail ? "Copied" : "Email"}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    triggerCopilotPrompt(
                      "Summarize Abhishek's 7+ years career trajectory"
                    )
                  }
                  className="w-full border border-[var(--rv-accent)]/35 bg-[var(--rv-wash)] px-3 py-2 font-mono text-[11px] text-[var(--rv-accent)] hover:border-[var(--rv-accent)] transition cursor-pointer"
                >
                  <span aria-hidden="true">✦</span> 30-sec AI Briefing
                </button>

                <a
                  href="/resume.pdf"
                  download="Abhishek-Rana-Resume.pdf"
                  onClick={() =>
                    trackEvent("resume_downloaded", { source: "profile_rail" })
                  }
                  className="block w-full text-center py-1.5 text-[13px] text-[var(--rv-muted)] hover:text-[var(--rv-accent)] underline underline-offset-4 transition"
                >
                  Download CV (PDF) ↓
                </a>
              </div>
            </div>
          </aside>

          {/* Main Technical Review Column */}
          <main id="main" className="min-w-0 py-8 lg:py-10">
            {/* 00 Overview / Hero */}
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

            {/* 01 Interactive AI Copilot */}
            <AiCopilot ref={copilotRef} />

            {/* 02 AI Frontend UX Lab */}
            <AiUxLab />

            {/* 03 What this looks like in practice */}
            <section
              id="practice"
              className="py-12 border-t border-[var(--rv-rule)] scroll-mt-8"
            >
              <div className="rv-kicker text-[var(--rv-accent)]">
                03 • ENGINEERING PHILOSOPHY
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
                04 • EXPERIENCE &amp; PROGRESSION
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

            {/* 05 Results by Area (Interactive Ledger inspired by ashwingupta.dev) */}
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

            {/* 06 Selected Systems / Projects */}
            <section
              id="projects"
              className="py-12 border-t border-[var(--rv-rule)] scroll-mt-8"
            >
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
                <div>
                  <div className="rv-kicker text-[var(--rv-accent)]">
                    06 • PRODUCTION CASE STUDIES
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

            {/* 07 Core Stack */}
            <section
              id="stack"
              className="py-12 border-t border-[var(--rv-rule)] scroll-mt-8"
            >
              <div className="rv-kicker text-[var(--rv-accent)]">
                07 • TECHNICAL CAPABILITIES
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

            {/* 08 Contact */}
            <section
              id="contact"
              className="py-12 border-t border-[var(--rv-rule)] scroll-mt-8"
            >
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="lg:col-span-5 space-y-5">
                  <div>
                    <div className="rv-kicker text-[var(--rv-emerald)]">
                      08 • GET IN TOUCH
                    </div>
                    <h2 className="rv-serif mt-2 text-3xl sm:text-4xl text-[var(--rv-ink)]">
                      Let&apos;s build something together.
                    </h2>
                    <p className="mt-3 text-sm text-[var(--rv-muted)] leading-relaxed">
                      Have a product you want to build, a frontend challenge you&apos;d like to talk through, or simply want to grab a coffee? Reaching out takes 30 seconds—pick whatever channel is easiest for you.
                    </p>
                  </div>

                  <div className="divide-y divide-[var(--rv-rule)] border-y border-[var(--rv-rule)]">
                    <div className="flex items-center justify-between py-3 gap-3">
                      <div>
                        <div className="rv-kicker">Email</div>
                        <a
                          href={`mailto:${PORTFOLIO_DATA.identity.email}?subject=${encodeURIComponent("Let's connect — Portfolio")}`}
                          onClick={() => trackEvent("contact_channel_clicked", { channel: "email" })}
                          className="text-sm font-medium text-[var(--rv-ink)] hover:text-[var(--rv-accent)] underline underline-offset-4"
                        >
                          {PORTFOLIO_DATA.identity.email}
                        </a>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard?.writeText(PORTFOLIO_DATA.identity.email);
                          setCopiedEmail(true);
                          setTimeout(() => setCopiedEmail(false), 2000);
                          trackEvent("email_copied", { source: "contact_section" });
                        }}
                        className="border border-[var(--rv-rule)] bg-[var(--rv-wash)] px-2.5 py-1 font-mono text-[11px] text-[var(--rv-accent)] hover:border-[var(--rv-accent)] transition cursor-pointer shrink-0"
                      >
                        {copiedEmail ? "Copied" : "Copy"}
                      </button>
                    </div>

                    <div className="flex items-center justify-between py-3 gap-3">
                      <div>
                        <div className="rv-kicker">Phone / WhatsApp</div>
                        <a
                          href="tel:+918130186161"
                          onClick={() => trackEvent("contact_channel_clicked", { channel: "phone" })}
                          className="text-sm font-medium text-[var(--rv-ink)] hover:text-[var(--rv-accent)]"
                        >
                          {PORTFOLIO_DATA.identity.phone}
                        </a>
                      </div>
                      <a
                        href="https://wa.me/918130186161?text=Hi%20Abhishek%2C%20saw%20your%20portfolio%20and%20would%20love%20to%20connect!"
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => trackEvent("contact_channel_clicked", { channel: "whatsapp" })}
                        className="border border-[var(--rv-rule)] bg-[var(--rv-wash)] px-2.5 py-1 font-mono text-[11px] text-[var(--rv-emerald)] hover:border-[var(--rv-emerald)] transition shrink-0"
                      >
                        WhatsApp ↗
                      </a>
                    </div>

                    <div className="flex items-center justify-between py-3 gap-3">
                      <div>
                        <div className="rv-kicker">Profiles</div>
                        <div className="text-sm text-[var(--rv-muted)]">
                          Connect on LinkedIn or browse code on GitHub
                        </div>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <a
                          href={PORTFOLIO_DATA.identity.linkedin}
                          target="_blank"
                          rel="me noopener noreferrer"
                          onClick={() => trackEvent("contact_channel_clicked", { channel: "linkedin" })}
                          className="border border-[var(--rv-rule)] bg-[var(--rv-wash)] px-2.5 py-1 font-mono text-[11px] text-[var(--rv-ink)] hover:border-[var(--rv-accent)] transition"
                        >
                          LinkedIn ↗
                        </a>
                        <a
                          href={PORTFOLIO_DATA.identity.github}
                          target="_blank"
                          rel="me noopener noreferrer"
                          onClick={() => trackEvent("contact_channel_clicked", { channel: "github" })}
                          className="border border-[var(--rv-rule)] bg-[var(--rv-wash)] px-2.5 py-1 font-mono text-[11px] text-[var(--rv-ink)] hover:border-[var(--rv-accent)] transition"
                        >
                          GitHub ↗
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 30-Second Quick Note / Coffee / Project Form */}
                <div className="lg:col-span-7 border border-[var(--rv-rule)] bg-[var(--rv-surface)] p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                    <span className="rv-kicker text-[var(--rv-accent)]">
                      Start a Conversation
                    </span>
                    <button
                      type="button"
                      onClick={() => setContactMessage(topicDrafts[contactTopic].draft)}
                      className="font-mono text-[11px] text-[var(--rv-accent)] hover:underline cursor-pointer"
                    >
                      <span aria-hidden="true">✦</span> Auto-draft message
                    </button>
                  </div>

                  {/* Topic / Intent Pills */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    {(["project", "coffee", "hiring"] as const).map((key) => (
                      <button
                        key={key}
                        type="button"
                        aria-pressed={contactTopic === key}
                        onClick={() => {
                          setContactTopic(key);
                          setContactResult(null);
                        }}
                        className={`border px-3 py-1.5 font-mono text-[11px] transition cursor-pointer ${
                          contactTopic === key
                            ? "border-[var(--rv-accent)] bg-[var(--rv-accent)] text-[var(--rv-on-accent)]"
                            : "border-[var(--rv-rule)] bg-[var(--rv-wash)] text-[var(--rv-ink)] hover:border-[var(--rv-accent)]"
                        }`}
                      >
                        {topicDrafts[key].label}
                      </button>
                    ))}
                  </div>

                  <p className="text-xs text-[var(--rv-muted)] mb-4">
                    {topicDrafts[contactTopic].blurb}
                  </p>

                  {contactResult ? (
                    <div className="rv-callout space-y-3">
                      <div className="font-mono text-xs text-[var(--rv-emerald)]">
                        <span aria-hidden="true">✓</span> {contactResult.confirmation}
                      </div>
                      <p className="text-xs text-[var(--rv-muted)]">
                        {contactResult.delivered
                          ? "Delivered directly to Abhishek's inbox. You can also open your email app or send a quick WhatsApp message."
                          : "To deliver it straight from your inbox right now, click below—or send a quick WhatsApp message."}
                      </p>
                      <div className="flex flex-wrap gap-2.5">
                        {!contactResult.delivered && (
                          <a
                            href={contactResult.mailtoUrl}
                            className="bg-[var(--rv-accent)] px-4 py-2 font-mono text-xs text-[var(--rv-on-accent)] hover:opacity-90 transition"
                          >
                            Open in Email App ↗
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setContactResult(null);
                            setContactMessage("");
                          }}
                          className="border border-[var(--rv-rule)] bg-[var(--rv-paper)] px-3 py-2 font-mono text-xs text-[var(--rv-ink)] hover:border-[var(--rv-accent)] cursor-pointer"
                        >
                          Write Another Note
                        </button>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleContactSubmit} className="space-y-3">
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label htmlFor="contact-name" className="sr-only">
                            Your name
                          </label>
                          <input
                            id="contact-name"
                            name="name"
                            type="text"
                            autoComplete="name"
                            required
                            value={contactName}
                            onChange={(e) => setContactName(e.target.value)}
                            placeholder="Your name"
                            className="w-full border border-[var(--rv-rule)] bg-[var(--rv-paper)] px-3.5 py-2 text-sm text-[var(--rv-ink)] placeholder:text-[var(--rv-muted)] focus:border-[var(--rv-accent)] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[var(--rv-accent)]/35"
                          />
                        </div>
                        <div>
                          <label htmlFor="contact-email" className="sr-only">
                            Your email (optional)
                          </label>
                          <input
                            id="contact-email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            value={contactEmail}
                            onChange={(e) => setContactEmail(e.target.value)}
                            placeholder="Your email (optional)"
                            className="w-full border border-[var(--rv-rule)] bg-[var(--rv-paper)] px-3.5 py-2 text-sm text-[var(--rv-ink)] placeholder:text-[var(--rv-muted)] focus:border-[var(--rv-accent)] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[var(--rv-accent)]/35"
                          />
                        </div>
                      </div>

                      <div>
                        <label htmlFor="contact-message" className="sr-only">
                          Message
                        </label>
                        <textarea
                          id="contact-message"
                          name="message"
                          rows={3}
                          required
                          value={contactMessage}
                          onChange={(e) => setContactMessage(e.target.value)}
                          placeholder={topicDrafts[contactTopic].draft}
                          className="w-full border border-[var(--rv-rule)] bg-[var(--rv-paper)] px-3.5 py-2.5 text-sm text-[var(--rv-ink)] placeholder:text-[var(--rv-muted)] focus:border-[var(--rv-accent)] focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-[var(--rv-accent)]/35"
                        />
                      </div>

                      {contactError && (
                        <div className="font-mono text-xs text-[var(--rv-amber)]">
                          {contactError}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <span className="font-mono text-[10px] text-[var(--rv-muted)]">
                          Typically replies within 24 hours
                        </span>
                        <button
                          type="submit"
                          disabled={contactSending}
                          className="bg-[var(--rv-ink)] px-5 py-2.5 font-mono text-xs text-[var(--rv-paper)] hover:opacity-90 disabled:opacity-50 transition cursor-pointer"
                        >
                          {contactSending ? "Preparing..." : "Send Note →"}
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              </div>
            </section>

            <footer className="border-t-2 border-[var(--rv-ink)] py-7 flex flex-col sm:flex-row items-center justify-between gap-2 font-mono text-[10px] uppercase tracking-wider text-[var(--rv-muted)]">
              <span>
                Next.js App Router • React 19 • SSE Generative UI •{" "}
                {PORTFOLIO_DATA.identity.name}
              </span>
              <span>{PORTFOLIO_DATA.identity.resumeNote}</span>
            </footer>
          </main>
        </div>
      </div>

      {/* Back-to-top Reading Progress Ring */}
      <BackToTopRing />

      {/* Fixed Editorial Utility Bar */}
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

      {/* Cmd+K AI Command Palette */}
      {cmdOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 backdrop-blur-sm pt-24 px-4"
          onClick={() => setCmdOpen(false)}
        >
          <div
            ref={cmdDialogRef}
            role="dialog"
            aria-modal="true"
            aria-label="AI Command Palette"
            className="w-full max-w-xl rounded-xl border border-[var(--rv-rule)] bg-[var(--rv-surface)] shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (cmdQuery.trim()) {
                  triggerCopilotPrompt(cmdQuery);
                  setCmdQuery("");
                }
              }}
              className="rounded-t-[11px] border-b border-[var(--rv-rule)] p-3 flex items-center gap-2 focus-within:border-[var(--rv-accent)] focus-within:ring-2 focus-within:ring-inset focus-within:ring-[var(--rv-accent)]/35"
            >
              <span className="font-mono text-xs text-[var(--rv-accent)] px-2">
                AI ⌘K
              </span>
              <label htmlFor="command-palette-input" className="sr-only">
                Ask AI anything or jump to a section
              </label>
              <input
                id="command-palette-input"
                name="query"
                ref={cmdInputRef}
                type="text"
                value={cmdQuery}
                onChange={(e) => setCmdQuery(e.target.value)}
                placeholder="Ask AI anything or jump to a section..."
                className="flex-1 bg-transparent text-sm text-[var(--rv-ink)] placeholder:text-[var(--rv-muted)] focus-visible:outline-hidden"
              />
              <button
                type="button"
                onClick={() => setCmdOpen(false)}
                className="rounded border border-[var(--rv-rule)] px-2 py-0.5 font-mono text-[10px] text-[var(--rv-muted)] cursor-pointer"
              >
                ESC
              </button>
            </form>
            <div className="p-3 space-y-2 max-h-80 overflow-y-auto">
              <div className="px-2 rv-kicker">Instant AI Prompts</div>
              {[
                "Summarize Abhishek's 7+ years career trajectory",
                "Tell me about his SSE + Redis system at Tata 1MG",
                "What AI dashboards & APIs did he ship at Nayan?",
                "Show his React, Node.js, SEO & AWS/GCP stack",
              ].map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => triggerCopilotPrompt(p)}
                  className="w-full text-left rounded-lg px-3 py-2 text-xs text-[var(--rv-ink)] hover:bg-[var(--rv-wash)] hover:text-[var(--rv-accent)] transition cursor-pointer"
                >
                  <span aria-hidden="true">✦</span> {p}
                </button>
              ))}
              <div className="px-2 pt-2 rv-kicker">Navigate Sections</div>
              <div className="grid grid-cols-2 gap-1.5">
                {RAIL_NAV.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={() => {
                      skipFocusRestoreRef.current = true;
                      setCmdOpen(false);
                    }}
                    className="rounded-lg px-3 py-2 text-xs text-[var(--rv-muted)] hover:bg-[var(--rv-paper)] hover:text-[var(--rv-ink)] transition"
                  >
                    <span className="font-mono text-[var(--rv-accent)] mr-1.5">
                      {item.num}
                    </span>
                    {item.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
