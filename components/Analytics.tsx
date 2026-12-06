"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

/**
 * Google Analytics, loaded only after hydration and once the browser is
 * idle. Loading it this way keeps gtag off the critical path on phones
 * (~470ms of blocking in Lighthouse) and, unlike next/script's lazyOnload,
 * never inserts a node into <body> while React is still hydrating it.
 */
export default function Analytics({ id }: { id: string }) {
  useEffect(() => {
    const load = () => {
      window.dataLayer = window.dataLayer || [];
      // gtag expects the arguments object itself, not an array.
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      function gtag(..._args: unknown[]) {
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer!.push(arguments);
      }
      gtag("js", new Date());
      gtag("config", id);
      const script = document.createElement("script");
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
      document.head.appendChild(script);
    };
    if (typeof window.requestIdleCallback === "function") {
      const handle = window.requestIdleCallback(load, { timeout: 4000 });
      return () => window.cancelIdleCallback(handle);
    }
    const timer = window.setTimeout(load, 2000);
    return () => window.clearTimeout(timer);
  }, [id]);

  return null;
}
