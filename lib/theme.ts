/** localStorage key for an explicit light/dark choice. No key means "follow the system". */
export const THEME_KEY = "theme";

export type Theme = "light" | "dark";

/**
 * Runs in <head> before the first paint so the page never flashes the
 * wrong theme. Kept tiny and dependency-free; it mirrors applyTheme().
 */
export const THEME_SCRIPT = `(function(){try{var s=localStorage.getItem("${THEME_KEY}");var t=s==="dark"||s==="light"?s:matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.dataset.theme=t;}catch(e){document.documentElement.dataset.theme="light";}})();`;
