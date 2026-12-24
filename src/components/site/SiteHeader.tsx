"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { trackEvent } from "@/lib/analytics";
import { readDocumentTheme, writeStoredTheme, type Theme } from "@/lib/theme";

const NAV = [
  { label: "Projects", href: "/#projects", match: "/projects" },
  { label: "Lab", href: "/lab", match: "/lab" },
  { label: "Writing", href: "/writing", match: "/writing" },
  { label: "Contact", href: "/#contact", match: null },
] as const;

const focusRing =
  "rounded-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--rv-accent)]";

export function SiteHeader() {
  const pathname = usePathname();
  const [theme, setTheme] = useState<Theme>("paper");

  useEffect(() => {
    // Sync from what the no-flash init script applied to <html>.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(readDocumentTheme());
  }, []);

  const toggle = () => {
    const next: Theme = theme === "paper" ? "dark" : "paper";
    document.documentElement.setAttribute("data-theme", next);
    writeStoredTheme(next);
    setTheme(next);
    trackEvent("theme_toggled", { theme: next });
  };

  const target = theme === "paper" ? "dark" : "paper";

  return (
    <header className="border-b border-[var(--rv-rule)] bg-[var(--rv-paper)] text-[var(--rv-ink)] print:hidden">
      <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center justify-between gap-x-5 gap-y-2 px-5 py-3">
        <Link href="/" className={`rv-serif text-lg ${focusRing}`}>
          Abhishek Rana
        </Link>
        <nav aria-label="Site" className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
          {NAV.map((item) => {
            const current = item.match !== null && pathname.startsWith(item.match);
            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={current ? "page" : undefined}
                className={`underline-offset-4 hover:underline ${focusRing} ${
                  current ? "text-[var(--rv-accent)]" : "text-[var(--rv-muted)]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={toggle}
            aria-pressed={theme === "dark"}
            aria-label={`Switch to ${target} theme`}
            className={`rv-kicker border border-[var(--rv-rule)] px-2 py-1 hover:text-[var(--rv-accent)] ${focusRing}`}
          >
            {theme === "dark" ? "Dark" : "Paper"}
          </button>
        </nav>
      </div>
    </header>
  );
}
