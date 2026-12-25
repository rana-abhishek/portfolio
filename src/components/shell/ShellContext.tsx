"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { trackEvent } from "@/lib/analytics";
import { applyTheme, readDocumentTheme, readStoredTheme, type Theme } from "@/lib/theme";
import { RAIL_NAV } from "./nav";

interface ShellContextValue {
  theme: Theme;
  toggleTheme: () => void;
  activeSection: string;
  copiedEmail: boolean;
  copyEmail: (email: string, source: string) => void;
}

const ShellContext = createContext<ShellContextValue | null>(null);

export function useShell() {
  const ctx = useContext(ShellContext);
  if (!ctx) throw new Error("useShell must be used within <ShellProvider>");
  return ctx;
}

export function ShellProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("paper");
  const [activeSection, setActiveSection] = useState<string>("overview");
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    // Sync from storage (or what the init script applied) after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(readStoredTheme() ?? readDocumentTheme());
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        }
      },
      { rootMargin: "-20% 0px -65% 0px", threshold: 0.05 },
    );
    for (const item of RAIL_NAV) {
      const el = document.getElementById(item.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  const toggleTheme = useCallback(() => {
    const next = theme === "paper" ? "dark" : "paper";
    applyTheme(next);
    setTheme(next);
    trackEvent("theme_toggled", { theme: next });
  }, [theme]);

  const copyEmail = useCallback((email: string, source: string) => {
    navigator.clipboard?.writeText(email);
    setCopiedEmail(true);
    setTimeout(() => setCopiedEmail(false), 2000);
    trackEvent("email_copied", { source });
  }, []);

  const value = useMemo<ShellContextValue>(
    () => ({
      theme,
      toggleTheme,
      activeSection,
      copiedEmail,
      copyEmail,
    }),
    [theme, toggleTheme, activeSection, copiedEmail, copyEmail],
  );

  return (
    <ShellContext.Provider value={value}>
      {children}
      <span role="status" aria-live="polite" className="sr-only">
        {copiedEmail ? "Email copied to clipboard" : ""}
      </span>
    </ShellContext.Provider>
  );
}
