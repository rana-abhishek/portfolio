"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { RAIL_NAV } from "./nav";
import { useShell } from "./ShellContext";

const INSTANT_PROMPTS = [
  "Summarize Abhishek's 7+ years career trajectory",
  "What does he lead at BlinkRx?",
  "Tell me about his SSE + Redis system at Tata 1MG",
  "What AI dashboards & APIs did he ship at Nayan?",
  "Show his React, Node.js, SEO & AWS/GCP stack",
];

export function CommandPalette() {
  const {
    cmdOpen,
    setCmdOpen,
    skipNextFocusRestore,
    skipFocusRestoreRef,
    cmdOpenerRef,
    triggerCopilotPrompt,
  } = useShell();
  const [cmdQuery, setCmdQuery] = useState("");
  const cmdDialogRef = useRef<HTMLDivElement>(null);
  const cmdInputRef = useRef<HTMLInputElement>(null);

  // Trap Tab focus inside the dialog and restore focus on dismissal.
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
  }, [cmdOpen, skipFocusRestoreRef, cmdOpenerRef]);

  if (!cmdOpen) return null;

  return (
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
          {INSTANT_PROMPTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => triggerCopilotPrompt(p)}
              className="w-full text-left rounded-lg px-3 py-2 text-xs text-[var(--rv-ink)] hover:bg-[var(--rv-wash)] hover:text-[var(--rv-accent)] transition cursor-pointer"
            >
              <span aria-hidden="true">✦</span> {p}
            </button>
          ))}
          <div className="px-2 pt-2 rv-kicker">Pages</div>
          <Link
            href="/lab"
            onClick={() => {
              skipNextFocusRestore();
              setCmdOpen(false);
            }}
            className="block rounded-lg px-3 py-2 text-xs text-[var(--rv-muted)] hover:bg-[var(--rv-paper)] hover:text-[var(--rv-ink)] transition"
          >
            Open AI UX lab
          </Link>
          <div className="px-2 pt-2 rv-kicker">Navigate Sections</div>
          <div className="grid grid-cols-2 gap-1.5">
            {RAIL_NAV.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => {
                  skipNextFocusRestore();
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
  );
}
