"use client";

import { RAIL_NAV } from "./nav";
import { useShell } from "./ShellContext";

export function MobileSectionNav() {
  const { activeSection } = useShell();
  return (
    <nav
      aria-label="Mobile section index"
      className="lg:hidden rv-no-scrollbar flex gap-2 overflow-x-auto border-b border-[var(--rv-rule)] px-1 py-3 text-xs max-sm:gap-1 max-sm:px-0"
    >
      {RAIL_NAV.map((item) => (
        <a
          key={item.id}
          href={`#${item.id}`}
          className={`shrink-0 rounded-full border px-3 py-1 font-mono text-[11px] transition max-sm:px-1.5 max-sm:text-[13px] ${
            activeSection === item.id
              ? "border-[var(--rv-accent)] bg-[var(--rv-wash)] text-[var(--rv-accent)]"
              : "border-[var(--rv-rule)] text-[var(--rv-muted)]"
          }`}
        >
          {item.label}
        </a>
      ))}
    </nav>
  );
}

export function RailSectionNav() {
  const { activeSection } = useShell();
  return (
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
            className={`leading-snug transition ${
              isActive
                ? "font-medium text-[var(--rv-accent)]"
                : "text-[var(--rv-muted)] hover:text-[var(--rv-ink)]"
            }`}
          >
            {item.label}
          </a>
        );
      })}
    </nav>
  );
}
