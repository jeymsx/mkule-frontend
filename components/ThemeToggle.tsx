"use client";

import { useEffect, useSyncExternalStore } from "react";
import { iconButtonClass } from "@/components/ui/primitives";
import { MoonIcon, SunIcon } from "@/components/ui/icons";
import { THEME_KEY, type Theme } from "@/lib/theme";

const root = () => document.documentElement;
const current = (): Theme => (root().dataset.theme === "dark" ? "dark" : "light");

// The theme lives on <html data-theme>; watch that attribute so every toggle stays in sync.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(root(), { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function applyTheme(theme: Theme) {
  root().dataset.theme = theme;
}

/**
 * Switches theme with a 300ms cross-fade. View transitions animate one
 * snapshot of the page (smooth even on long pages); older browsers fade
 * colours instead. Reduced motion switches instantly.
 */
function setTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {}

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
    applyTheme(theme);
    return;
  }
  if (document.startViewTransition) {
    document.startViewTransition(() => applyTheme(theme));
    return;
  }
  const el = root();
  el.classList.add("theme-fade");
  applyTheme(theme);
  window.setTimeout(() => el.classList.remove("theme-fade"), 300);
}

export default function ThemeToggle({ className = "" }: { className?: string }) {
  const theme = useSyncExternalStore(subscribe, current, () => "light" as Theme);
  const isDark = theme === "dark";

  // Keep the browser chrome (mobile address bar) the same colour as the page.
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", isDark ? "#0f1115" : "#ffffff");
  }, [isDark]);

  // Until the reader picks a theme, follow the system setting live.
  useEffect(() => {
    const media = matchMedia("(prefers-color-scheme: dark)");
    const onSystemChange = (e: MediaQueryListEvent) => {
      let saved: string | null = null;
      try {
        saved = localStorage.getItem(THEME_KEY);
      } catch {}
      if (!saved) applyTheme(e.matches ? "dark" : "light");
    };
    media.addEventListener("change", onSystemChange);
    return () => media.removeEventListener("change", onSystemChange);
  }, []);

  return (
    <button
      type="button"
      aria-label="Dark mode"
      aria-pressed={isDark}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className={iconButtonClass("ghost", className)}
    >
      {/* Both icons render; CSS picks one, so the server HTML is right before hydration. */}
      <MoonIcon className="dark:hidden" />
      <SunIcon className="hidden dark:block" />
    </button>
  );
}
