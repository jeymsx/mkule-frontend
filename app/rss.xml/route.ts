import { getRecentPosts } from "@/lib/api";
import { postAuthorName, postHref, SITE_URL, toPlainText } from "@/lib/format";
import type { WPPost } from "@/lib/types";

export const revalidate = 3600;

const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const cdata = (s: string) => `<![CDATA[${s.replaceAll("]]>", "]]]]><![CDATA[>")}]]>`;

function rssDate(iso: string | undefined): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? null : date.toUTCString();
}

function item(post: WPPost): string {
  const url = `${SITE_URL}${postHref(post)}`;
  const pubDate = rssDate(post.date);
  return `
    <item>
      <title>${xml(toPlainText(post.title.rendered))}</title>
      <link>${xml(url)}</link>
      <guid isPermaLink="true">${xml(url)}</guid>${pubDate ? `\n      <pubDate>${pubDate}</pubDate>` : ""}
      <dc:creator>${xml(postAuthorName(post))}</dc:creator>
      <description>${cdata(post.excerpt.rendered)}</description>
      <content:encoded>${cdata(post.content?.rendered ?? "")}</content:encoded>
    </item>`;
}

export async function GET() {
  const res = await getRecentPosts(20);

  if (!res.ok) {
    return new Response("Feed temporarily unavailable", {
      status: 503,
      headers: { "Retry-After": "600", "Cache-Control": "no-store" },
    });
  }

  const newest = res.items[0];
  const lastBuildDate = rssDate(newest?.modified ?? newest?.date) ?? new Date(0).toUTCString();

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:content="http://purl.org/rss/1.0/modules/content/" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>The Manila Collegian</title>
    <link>${xml(SITE_URL)}</link>
    <description>Official Student Publication of the University of the Philippines Manila</description>
    <language>en-us</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${xml(`${SITE_URL}/rss.xml`)}" rel="self" type="application/rss+xml" />${res.items.map(item).join("")}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
