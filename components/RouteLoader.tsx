"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Image from "next/image";

/** Fast (prefetched) navigations finish before this, so they never flash the overlay. */
const SHOW_DELAY_MS = 180;
/** Never block the page for longer than this, whatever happens to the navigation. */
const SAFETY_TIMEOUT_MS = 8000;

type Phase = "idle" | "waiting" | "shown";

export default function RouteLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const url = `${pathname}?${searchParams.toString()}`;
  const [phase, setPhase] = useState<Phase>("idle");

  // Navigation finished: reset during render instead of in an effect.
  const [prevUrl, setPrevUrl] = useState(url);
  if (url !== prevUrl) {
    setPrevUrl(url);
    setPhase("idle");
  }

  useEffect(() => {
    // Capture phase, so this runs before next/link calls preventDefault on its own clicks.
    const handleClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = (e.target as Element | null)?.closest?.("a");
      if (!anchor || !anchor.href || anchor.hasAttribute("download")) return;
      if (anchor.target && anchor.target !== "_self") return;

      const dest = new URL(anchor.href, window.location.href);
      if (dest.origin !== window.location.origin) return;
      // Same page or hash-only change: the URL the loader waits for will never change.
      if (dest.pathname === window.location.pathname && dest.search === window.location.search) return;

      setPhase("waiting");
    };

    window.addEventListener("click", handleClick, true);
    return () => window.removeEventListener("click", handleClick, true);
  }, []);

  useEffect(() => {
    if (phase === "idle") return;
    const show = phase === "waiting" ? setTimeout(() => setPhase("shown"), SHOW_DELAY_MS) : undefined;
    const reset = setTimeout(() => setPhase("idle"), SAFETY_TIMEOUT_MS);
    return () => {
      clearTimeout(show);
      clearTimeout(reset);
    };
  }, [phase]);

  const visible = phase === "shown";

  return (
    <>
      <span role="status" className="sr-only">
        {visible ? "Loading page…" : ""}
      </span>
      <div
        aria-hidden="true"
        className={`fixed inset-0 z-[9999] flex items-center justify-center bg-paper transition-opacity duration-200 ease-out ${
          visible ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex flex-col items-center gap-6">
          <Image
            src="/logomark.png"
            alt=""
            width={120}
            height={120}
            className={`transition-[opacity,transform] duration-300 ease-out ${visible ? "scale-100 opacity-100" : "scale-95 opacity-0"}`}
          />
          <div className="w-12 h-[2px] bg-wash-strong overflow-hidden">
            {visible && <div className="h-full bg-brand animate-loading-bar" />}
          </div>
        </div>
      </div>
    </>
  );
}
