import { getIssues, getRecentPosts } from "@/lib/api";
import {
  SECTIONS,
  SITE_URL,
  formatLongDate,
  postAuthorName,
  postCategory,
  postHref,
  sectionHref,
  toExcerpt,
  toPlainText,
} from "@/lib/format";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/seo";

export const revalidate = 3600;

/**
 * /llms.txt: a plain Markdown map of the site for AI assistants and
 * agents (https://llmstxt.org). Lists sections, recent stories with a
 * one-line summary, print issues and the machine-readable feeds.
 */
export async function GET() {
  const [posts, issues] = await Promise.all([getRecentPosts(50), getIssues(12)]);

  const stories = posts.ok
    ? posts.items.map((p) => {
        const summary = p.acf?.dek ? toPlainText(p.acf.dek) : toExcerpt(p.excerpt.rendered);
        const meta = `${toPlainText(postCategory(p))}, ${toPlainText(postAuthorName(p))}, ${formatLongDate(p.date)}`;
        return `- [${toPlainText(p.title.rendered)}](${SITE_URL}${postHref(p)}): ${summary} (${meta})`;
      })
    : [];

  const prints = issues.ok ? issues.items.map((i) => `- ${toPlainText(i.title.rendered)} (${formatLongDate(i.date)})`) : [];

  const body = `# ${SITE_NAME}

> ${SITE_DESCRIPTION} Student-run news, features, culture, opinion and editorials from UP Manila, in English and Filipino.

Articles live at ${SITE_URL}/news/{slug}. Each article page carries NewsArticle and BreadcrumbList JSON-LD with its section, author, dates and language.

## Sections

${SECTIONS.map((s) => `- [${s}](${SITE_URL}${sectionHref(s)})`).join("\n")}

## Recent stories

${stories.join("\n") || "- (Stories are temporarily unavailable.)"}

## Print issues

Full PDFs of the print edition: ${SITE_URL}/issues

${prints.join("\n")}

## Feeds and site data

- [RSS feed](${SITE_URL}/rss.xml): latest stories with full text
- [Sitemap](${SITE_URL}/sitemap.xml)
- [Search](${SITE_URL}/search?q=example): replace "example" with a query

## About

- [About the Collegian](${SITE_URL}/about)
- [Editorial board](${SITE_URL}/editorial-board)
- [Contact the editors](${SITE_URL}/contact)
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
