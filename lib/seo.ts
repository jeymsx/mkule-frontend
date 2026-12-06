import type { Metadata } from "next";
import { SITE_URL } from "./format";

export const SITE_NAME = "The Manila Collegian";
export const SITE_DESCRIPTION = "Official Student Publication of the University of the Philippines Manila.";
export const DEFAULT_OG_IMAGE = "/og.png";

export const SOCIAL_LINKS = [
  "https://facebook.com/themanilacollegian",
  "https://instagram.com/themanilacollegian",
  "https://twitter.com/mkule",
  "https://tiktok.com/@themanilacollegian",
];

/**
 * Metadata for one page: title, description, canonical URL and matching
 * Open Graph / X card tags. Next merges metadata shallowly, so each page
 * sets the whole openGraph object rather than relying on the layout's.
 */
export function pageMetadata({
  title,
  description,
  path,
  image,
  type = "website",
  publishedTime,
  modifiedTime,
  section,
}: {
  title?: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  section?: string;
}): Metadata {
  const images = [image || DEFAULT_OG_IMAGE];
  const ogTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      type,
      siteName: SITE_NAME,
      locale: "en_PH",
      url: path,
      title: ogTitle,
      description,
      images,
      ...(type === "article" ? { publishedTime, modifiedTime, section } : {}),
    },
    twitter: { card: "summary_large_image", title: ogTitle, description, images },
  };
}

/** schema.org BreadcrumbList; the last crumb is the current page. */
export function breadcrumbJsonLd(crumbs: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: `${SITE_URL}${c.path}`,
    })),
  };
}

export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "NewsMediaOrganization",
  name: SITE_NAME,
  alternateName: "Mkule",
  url: SITE_URL,
  logo: `${SITE_URL}/logo-header.png`,
  description: SITE_DESCRIPTION,
  sameAs: SOCIAL_LINKS,
  parentOrganization: { "@type": "CollegeOrUniversity", name: "University of the Philippines Manila" },
};

export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: SITE_NAME,
  url: SITE_URL,
  inLanguage: "en",
  potentialAction: {
    "@type": "SearchAction",
    target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/search?q={search_term_string}` },
    "query-input": "required name=search_term_string",
  },
};

/** Serialise JSON-LD for a <script> tag; escapes "<" so content can't close the tag. */
export const jsonLdScript = (data: unknown) => ({ __html: JSON.stringify(data).replace(/</g, "\u003c") });
