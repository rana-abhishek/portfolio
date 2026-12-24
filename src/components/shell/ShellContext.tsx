"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import type { AiCopilotHandle } from "@/components/AiCopilot";
import { trackEvent } from "@/lib/analytics";
import { readDocumentTheme, readStoredTheme, writeStoredTheme, type Theme } from "@/lib/theme";
import { RAIL_NAV } from "./nav";

interface ShellContextValue {
  theme: Theme;
  toggleTheme: () => void;
  activeSection: string;
  cmdOpen: boolean;
  setCmdOpen: (open: boolean) => void;
  /** Mark the next palette close as navigation so focus is not restored to the opener. */
  skipNextFocusRestore: () => void;
  skipFocusRestoreRef: RefObject<boolean>;
  cmdOpenerRef: RefObject<HTMLElement | null>;
  copilotRef: RefObject<AiCopilotHandle | null>;
  triggerCopilotPrompt: (prompt: string) => void;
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
  const [cmdOpen, setCmdOpenState] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const copilotRef = useRef<AiCopilotHandle>(null);
  const skipFocusRestoreRef = useRef(false);
  const cmdOpenerRef = useRef<HTMLElement | null>(null);
  const cmdOpenRef = useRef(false);

  useEffect(() => {
    // Sync from storage (or what the init script applied) after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(readStoredTheme() ?? readDocumentTheme());
  }, []);

  useEffect(() => {
    cmdOpenRef.current = cmdOpen;
  }, [cmdOpen]);

  // Track the last focused element while the palette is closed so focus can be restored to it.
  useEffect(() => {
    const onFocusIn = (e: FocusEvent) => {
      if (!cmdOpenRef.current && e.target instanceof HTMLElement) {
        cmdOpenerRef.current = e.target;
      }
    };
    document.addEventListener("focusin", onFocusIn);
    return () => document.removeEventListener("focusin", onFocusIn);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (!cmdOpen) {
          trackEvent("command_palette_opened", { source: "keyboard_shortcut" });
        }
        setCmdOpenState((prev) => !prev);
      } else if (e.key === "Escape") {
        setCmdOpenState(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [cmdOpen]);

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
    document.documentElement.setAttribute("data-theme", next);
    writeStoredTheme(next);
    setTheme(next);
    trackEvent("theme_toggled", { theme: next });
  }, [theme]);

  const setCmdOpen = useCallback((open: boolean) => setCmdOpenState(open), []);

  const skipNextFocusRestore = useCallback(() => {
    skipFocusRestoreRef.current = true;
  }, []);

  const triggerCopilotPrompt = useCallback((prompt: string) => {
    skipFocusRestoreRef.current = true;
    setCmdOpenState(false);
    document.getElementById("copilot")?.scrollIntoView({ behavior: "smooth" });
    copilotRef.current?.submitPrompt(prompt);
  }, []);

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
      cmdOpen,
      setCmdOpen,
      skipNextFocusRestore,
      skipFocusRestoreRef,
      cmdOpenerRef,
      copilotRef,
      triggerCopilotPrompt,
      copiedEmail,
      copyEmail,
    }),
    [
      theme,
      toggleTheme,
      activeSection,
      cmdOpen,
      setCmdOpen,
      skipNextFocusRestore,
      triggerCopilotPrompt,
      copiedEmail,
      copyEmail,
    ],
  );

  return <ShellContext.Provider value={value}>{children}</ShellContext.Provider>;
}
