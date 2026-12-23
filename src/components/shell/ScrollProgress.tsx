"use client";

import { useSyncExternalStore } from "react";

/* Scroll progress store: rAF-throttled, isolated from the rest of the shell renders. */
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

export function ReadPercent() {
  return <span>Read: {useScrollPct()}%</span>;
}

export function BackToTopRing() {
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
