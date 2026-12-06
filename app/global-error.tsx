"use client";

import "./globals.css";
import { buttonClass, textLinkClass } from "@/components/ui/primitives";
import { THEME_SCRIPT } from "@/lib/theme";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh flex flex-col items-center justify-center gap-6 px-6 text-center bg-paper text-ink">
        <title>Something went wrong | The Manila Collegian</title>
        <h1 className="text-4xl font-serif font-black">Something went wrong</h1>
        <p className="text-muted max-w-md leading-relaxed">
          The site couldn&apos;t be loaded right now. Please try again in a moment.
        </p>
        <button
          type="button"
          onClick={reset}
          className={buttonClass()}
        >
          Try again
        </button>
        {/* Plain <a>: a full reload is wanted when the root layout itself failed. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className={textLinkClass}>
          Return to Homepage
        </a>
      </body>
    </html>
  );
}
