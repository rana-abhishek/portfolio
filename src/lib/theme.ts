export const THEME_STORAGE_KEY = "theme";

export type Theme = "paper" | "dark";

export function isTheme(value: unknown): value is Theme {
  return value === "paper" || value === "dark";
}

export function readStoredTheme(): Theme | null {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isTheme(value) ? value : null;
  } catch {
    return null;
  }
}

export function writeStoredTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Storage blocked (e.g. Safari private mode); theme just won't persist.
  }
}

/** Reads the theme applied to <html> (by the init script or a toggle). */
export function readDocumentTheme(): Theme {
  const value = document.documentElement.dataset.theme;
  return isTheme(value) ? value : "paper";
}

/** Applies a theme to <html> and persists it. */
export function applyTheme(theme: Theme): void {
  document.documentElement.setAttribute("data-theme", theme);
  writeStoredTheme(theme);
}

/** Runs before first paint to apply the saved theme; unknown values leave paper. */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});if(t==="paper"||t==="dark"){document.documentElement.setAttribute("data-theme",t);}}catch(e){}})();`.replace(
  /</g,
  "\\u003c",
);
