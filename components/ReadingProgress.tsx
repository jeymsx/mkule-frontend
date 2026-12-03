"use client";

import { useEffect, useRef } from "react";

/** Thin brand bar across the top that fills as the article is scrolled. */
export default function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar.current) bar.current.style.transform = `scaleX(${progress})`;
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div aria-hidden="true" className="fixed top-0 left-0 w-full h-1 z-[60] pointer-events-none">
      {/* Initial transform is inline (not scale-x-0): Tailwind's scale utilities use the
          separate `scale` property, which would multiply with the transform set on scroll. */}
      <div
        ref={bar}
        className="h-full w-full origin-left bg-brand will-change-transform"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}
