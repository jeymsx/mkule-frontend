import { Suspense, type ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import { Merriweather, Libre_Franklin } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import RouteLoader from "@/components/RouteLoader";
import ScrollToTop from "@/components/ScrollToTop";
import Analytics from "@/components/Analytics";
import { getLatestIssuePdf } from "@/lib/api";
import { SITE_URL, toDriveView } from "@/lib/format";
import { THEME_SCRIPT } from "@/lib/theme";
import { DEFAULT_OG_IMAGE, SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";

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
  description: SITE_DESCRIPTION,
  // Defaults for pages without their own; each page sets its canonical URL via pageMetadata().
  openGraph: { type: "website", siteName: SITE_NAME, locale: "en_PH", images: [DEFAULT_OG_IMAGE] },
  twitter: { card: "summary_large_image", images: [DEFAULT_OG_IMAGE] },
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
        <link rel="alternate" type="application/rss+xml" title={SITE_NAME} href="/rss.xml" />
      </head>
      <body className="antialiased">
        <Header latestIssueUrl={latestIssuePdf ? toDriveView(latestIssuePdf) : undefined} />

        <Suspense fallback={null}>
          <RouteLoader />
        </Suspense>

        <div id="main" tabIndex={-1} className="outline-none">
          {/* If a page's client JS is still loading when hydration reaches it, this boundary waits for it
              on its own. Without it React replays #main and can fail hydration (React error #418). */}
          <Suspense fallback={null}>{children}</Suspense>
        </div>

        <Footer />
        <ScrollToTop />

        {GA_ID && <Analytics id={GA_ID} />}
      </body>
    </html>
  );
}
