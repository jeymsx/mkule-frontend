import type { WPPost } from "./types";

const TZ = "Asia/Manila";

/** "Feb 12, 2026" */
export const formatShortDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: TZ });

/** "February 12, 2026" */
export const formatLongDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: TZ });

/** "01:31 PM" in Manila time */
export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: true, timeZone: TZ });

const ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  hellip: "…",
  mdash: "—",
  ndash: "–",
  lsquo: "‘",
  rsquo: "’",
  ldquo: "“",
  rdquo: "”",
};

/** Strip tags and decode HTML entities, for <title>, alt text, meta descriptions and JSON-LD. */
export function toPlainText(html: string | undefined): string {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, name) => ENTITIES[name.toLowerCase()] ?? m)
    .replace(/\s+/g, " ")
    .trim();
}

/** Plain-text excerpt. WordPress ends cut excerpts with " [&hellip;]"; show a plain ellipsis instead. */
export function toExcerpt(html: string | undefined): string {
  return toPlainText(html).replace(/\s*\[…\]$/, "…");
}

export function readingTime(html: string | undefined): number {
  const words = toPlainText(html).split(" ").filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 225));
}

// ---------- post field helpers ----------

export const postAuthor = (post: WPPost) => post._embedded?.author?.[0];
export const postAuthorName = (post: WPPost) => postAuthor(post)?.name || "Staff";
export const postCategory = (post: WPPost, fallback = "News") => post._embedded?.["wp:term"]?.[0]?.[0]?.name || fallback;
export const postImage = (post: WPPost) => post._embedded?.["wp:featuredmedia"]?.[0];
export const postHref = (post: Pick<WPPost, "slug">) => `/news/${encodeURIComponent(post.slug)}`;

/** Google Drive share links → embeddable /preview links. */
export function toDrivePreview(link: string): string {
  return link.includes("drive.google.com") ? link.replace(/\/(view|edit)[^/]*$/, "/preview") : link;
}

/** Google Drive /preview links → the normal viewer, for "open in new tab". */
export function toDriveView(link: string): string {
  return link.includes("drive.google.com") ? link.replace(/\/(preview|edit)[^/]*$/, "/view") : link;
}

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://mkule.vercel.app").replace(/\/$/, "");

export const SECTIONS = ["News", "Features", "Culture", "Opinion", "Editorial", "Grafx"] as const;
export const sectionHref = (name: string) => `/category/${name.toLowerCase()}`;
