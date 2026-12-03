import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { Merriweather, Libre_Franklin } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import RouteLoader from "@/components/RouteLoader";
import ScrollToTop from "@/components/ScrollToTop";
import { getLatestIssuePdf } from "@/lib/api";
import { SITE_URL, toDriveView } from "@/lib/format";

const merriweather = Merriweather({
  subsets: ["latin"],
  weight: ["300", "400", "700", "900"],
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

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export default async function RootLayout({ children }: { children: ReactNode }) {
  const latestIssuePdf = await getLatestIssuePdf();

  return (
    <html lang="en" className={`${merriweather.variable} ${libreFranklin.variable}`}>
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

        {GA_ID && <GoogleAnalytics gaId={GA_ID} />}
      </body>
    </html>
  );
}
