"use client";

import { useEffect, useState } from "react";

export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = document.documentElement;
      const scrollY = window.scrollY;
      const max = el.scrollHeight - el.clientHeight;
      setIsVisible(scrollY > 300);
      setScrollProgress(max > 0 ? Math.min(100, (scrollY / max) * 100) : 0);
    };
    const handleScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    frame = requestAnimationFrame(update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  const scrollToTop = () => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <div
      className={`fixed bottom-8 right-8 z-40 transition-[opacity,transform,visibility] duration-300 ease-out ${
        isVisible ? "visible opacity-100 translate-y-0 scale-100" : "invisible opacity-0 translate-y-2 scale-95"
      }`}
    >
      <button
        type="button"
        onClick={scrollToTop}
        aria-label="Scroll to top"
        className="group relative flex items-center justify-center w-12 h-12 bg-paper/80 backdrop-blur-md border border-line-soft rounded-full shadow-float hover:shadow-float-hover hover:border-brand/30 transition-[box-shadow,border-color,transform] duration-200 ease-out active:scale-[0.97]"
      >
        <svg aria-hidden="true" className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="16" fill="none" stroke="currentColor" strokeWidth="1.5" pathLength="100" className="text-wash-strong" />
          <circle
            cx="18"
            cy="18"
            r="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            pathLength="100"
            strokeDasharray="100"
            strokeDashoffset={100 - scrollProgress}
            strokeLinecap="round"
            className="text-brand"
          />
        </svg>

        <svg
          aria-hidden="true"
          xmlns="http://www.w3.org/2000/svg"
          className="h-4 w-4 text-ink-soft group-hover:text-brand group-hover:-translate-y-0.5 transition-[color,transform] duration-200 ease-out"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={3}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
        </svg>

        <span
          aria-hidden="true"
          className="absolute right-full mr-4 px-2 py-1 bg-ink text-paper text-[9px] font-sans font-black uppercase tracking-widest rounded opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-150 pointer-events-none whitespace-nowrap"
        >
          Back to Top
        </span>
      </button>
    </div>
  );
}
