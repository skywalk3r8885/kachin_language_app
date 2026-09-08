/**
 * Light / dark mode.
 *
 * One palette (green / jade); this only chooses between its light and dark
 * variants, both defined in app/globals.css.
 */

export type ThemeMode = "light" | "dark";

export const DEFAULT_MODE: ThemeMode = "light";

export const THEME_MODE_STORAGE_KEY = "kla.theme";

export function isThemeMode(value: unknown): value is ThemeMode {
  return value === "light" || value === "dark";
}

/**
 * Runs before first paint so a saved dark mode never flashes light first.
 * Injected as an inline script in the root layout. Falls back to the operating
 * system preference when nothing is saved.
 */
export const themeBootstrapScript = `
(function(){try{
  var m = localStorage.getItem(${JSON.stringify(THEME_MODE_STORAGE_KEY)});
  var dark = m === "dark" || (m === null &&
    window.matchMedia("(prefers-color-scheme: dark)").matches);
  if (dark) document.documentElement.classList.add("dark");
}catch(e){}})();
`.trim();
