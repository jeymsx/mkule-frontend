"use client";

import "./globals.css";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en">
      <body className="min-h-dvh flex flex-col items-center justify-center gap-6 px-6 text-center bg-paper text-ink">
        <title>Something went wrong | The Manila Collegian</title>
        <h1 className="text-4xl font-serif font-black">Something went wrong</h1>
        <p className="text-muted max-w-md leading-relaxed">
          The site couldn&apos;t be loaded right now. Please try again in a moment.
        </p>
        <button
          type="button"
          onClick={reset}
          className="bg-ink text-paper rounded-full px-8 py-3 font-black uppercase text-[10px] tracking-[0.2em] hover:bg-brand transition-[background-color,transform] duration-200 ease-out active:scale-[0.97]"
        >
          Try again
        </button>
        {/* Plain <a>: a full reload is wanted when the root layout itself failed. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className="text-brand font-bold uppercase tracking-widest text-xs">
          Return to Homepage
        </a>
      </body>
    </html>
  );
}
