import { Suspense, type ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Merriweather, Libre_Franklin } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import RouteLoader from "@/components/RouteLoader";
import ScrollToTop from "@/components/ScrollToTop";
import { getLatestIssuePdf } from "@/lib/api";
import { SITE_URL, toDriveView } from "@/lib/format";
import { THEME_SCRIPT } from "@/lib/theme";

const merriweather = Merriweather({
  subsets: ["latin"],
  weight: ["400", "700", "900"],
  variable: "--font-merriweather",
});

const libreFranklin = Libre_Franklin({
  subsets: ["latin"],
  variable: "--font-libre-franklin",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "The Manila Collegian",
    template: "%s | The Manila Collegian",
  },
  description: "Official Student Publication of the University of the Philippines Manila.",
};

export const viewport: Viewport = {
  colorScheme: "light dark",
  themeColor: "#ffffff",
};

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export default async function RootLayout({ children }: { children: ReactNode }) {
  const latestIssuePdf = await getLatestIssuePdf();

  return (
    // data-theme is set by THEME_SCRIPT before React hydrates, so the attribute differs from the server HTML.
    <html lang="en" className={`${merriweather.variable} ${libreFranklin.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="antialiased">
        <Header latestIssueUrl={latestIssuePdf ? toDriveView(latestIssuePdf) : undefined} />

        <Suspense fallback={null}>
          <RouteLoader />
        </Suspense>

        <div id="main" tabIndex={-1} className="outline-none">
          {children}
        </div>

        <Footer />
        <ScrollToTop />

        {/* Analytics loads after the page is idle (lazyOnload) so it never competes with
            the first render; on phones it was ~470ms of main-thread blocking. */}
        {GA_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="lazyOnload" />
            <Script id="ga-init" strategy="lazyOnload">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config",${JSON.stringify(GA_ID)});`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
