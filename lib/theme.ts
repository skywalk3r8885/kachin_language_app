/**
 * THEMES
 * ======
 * Two independent switches:
 *
 *   theme  — which palette   ("jade" | "panda")  -> <html data-theme="...">
 *   mode   — light or dark   ("light" | "dark")  -> <html class="dark">
 *
 * They compose: every theme has its own light AND dark variant, so the dark
 * mode button works the same whichever theme is selected. All four
 * combinations are defined in app/globals.css.
 */

export type ThemeId = "jade" | "panda";
export type ThemeMode = "light" | "dark";

export const DEFAULT_THEME: ThemeId = "jade";
export const DEFAULT_MODE: ThemeMode = "light";

/** Existing key — kept so people who already picked dark mode keep it. */
export const THEME_MODE_STORAGE_KEY = "kla.theme";
export const THEME_ID_STORAGE_KEY = "kla.themeId";

type ThemeMeta = {
  id: ThemeId;
  name: string;
  description: string;
  /** Swatches for the switcher UI only — real values live in globals.css. */
  swatches: string[];
};

export const THEMES: ThemeMeta[] = [
  {
    id: "jade",
    name: "Jade",
    description: "Green and gold",
    swatches: ["#2E7D32", "#FBC02D", "#1E88E5"],
  },
  {
    id: "panda",
    name: "Red Panda",
    description: "Warm amber and cream",
    swatches: ["#D97706", "#F4B942", "#2E7D5A"],
  },
];

export function isThemeId(value: unknown): value is ThemeId {
  return value === "jade" || value === "panda";
}

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === "light" || value === "dark";
}

/** The theme after this one, wrapping around. */
export function nextTheme(current: ThemeId): ThemeId {
  const index = THEMES.findIndex((theme) => theme.id === current);
  return THEMES[(index + 1) % THEMES.length].id;
}

export function getThemeMeta(id: ThemeId) {
  return THEMES.find((theme) => theme.id === id) ?? THEMES[0];
}

/**
 * Runs before first paint so a saved theme or dark mode never flashes the
 * default first. Injected as an inline script in the root layout.
 *
 * Dark mode falls back to the operating system preference when nothing is
 * saved; the palette falls back to Jade.
 */
export const themeBootstrapScript = `
(function(){try{
  var d = document.documentElement;

  var t = localStorage.getItem(${JSON.stringify(THEME_ID_STORAGE_KEY)});
  if (t === "jade" || t === "panda") d.setAttribute("data-theme", t);

  var m = localStorage.getItem(${JSON.stringify(THEME_MODE_STORAGE_KEY)});
  var dark = m === "dark" || (m === null &&
    window.matchMedia("(prefers-color-scheme: dark)").matches);
  if (dark) d.classList.add("dark");
}catch(e){}})();
`.trim();
