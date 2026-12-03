// Data access for every page. The site ships a static snapshot of its former
// WordPress backend (lib/content.ts), so these never fail; they keep the
// ok/error result shape so pages still handle a missing or empty source.
import { AUTHORS, CATEGORIES, POSTS } from "./content";
import { toPlainText } from "./format";
import type { ListResult, WPAuthor, WPCategory, WPPost } from "./types";

/** Single-item lookup: `data: null` means "not found", `ok: false` means the source failed. */
export type ItemResult<T> = { ok: true; data: T | null } | { ok: false };

function page<T>(items: T[], perPage: number, pageNumber = 1): ListResult<T> {
  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  const start = (Math.max(1, pageNumber) - 1) * perPage;
  return { ok: true, items: items.slice(start, start + perPage), totalPages };
}

const inCategory = (post: WPPost, id: number) => post.categories?.includes(id) ?? false;

// ---------- categories ----------

export async function getCategory(slug: string): Promise<ItemResult<WPCategory>> {
  return { ok: true, data: CATEGORIES.find((c) => c.slug === slug) ?? null };
}

export async function getCategories(): Promise<ListResult<WPCategory>> {
  return { ok: true, items: CATEGORIES, totalPages: 1 };
}

const issuesId = CATEGORIES.find((c) => c.slug === "issues")?.id;
const ARTICLES = POSTS.filter((p) => issuesId === undefined || !inCategory(p, issuesId));

// ---------- posts ----------

/** Latest posts across every section except print issues. */
export async function getLatestPosts(perPage = 10): Promise<ListResult<WPPost>> {
  return page(ARTICLES, perPage);
}

export async function getPostsByCategory(
  slug: string,
  { perPage = 4, page: pageNumber = 1 }: { perPage?: number; page?: number } = {}
): Promise<ListResult<WPPost> & { category: WPCategory | null }> {
  const category = CATEGORIES.find((c) => c.slug === slug) ?? null;
  if (!category) return { ok: true, items: [], totalPages: 0, category: null };
  return { ...page(POSTS.filter((p) => inCategory(p, category.id)), perPage, pageNumber), category };
}

export async function getPost(slug: string): Promise<ItemResult<WPPost>> {
  let key = slug;
  try {
    key = decodeURIComponent(slug);
  } catch {}
  return { ok: true, data: POSTS.find((p) => p.slug === key) ?? null };
}

export async function getRelatedPosts(categoryId: number, excludeId: number): Promise<ListResult<WPPost>> {
  return page(POSTS.filter((p) => p.id !== excludeId && inCategory(p, categoryId)), 3);
}

export async function searchPosts(query: string, pageNumber: number, order: "asc" | "desc"): Promise<ListResult<WPPost>> {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const matches = ARTICLES.filter((p) => {
    const text = `${toPlainText(p.title.rendered)} ${toPlainText(p.content?.rendered)}`.toLowerCase();
    return terms.every((t) => text.includes(t));
  });
  return page(order === "asc" ? [...matches].reverse() : matches, 10, pageNumber);
}

/** Recent posts for the RSS feed and sitemap. */
export async function getRecentPosts(perPage: number): Promise<ListResult<WPPost>> {
  return page(ARTICLES, perPage);
}

/** Every article slug, for static generation. */
export function getAllPostSlugs(): string[] {
  return ARTICLES.map((p) => p.slug);
}

// ---------- authors ----------

export async function getAuthor(slug: string): Promise<ItemResult<WPAuthor>> {
  return { ok: true, data: AUTHORS.find((a) => a.slug === slug) ?? null };
}

export async function getPostsByAuthor(authorId: number, pageNumber: number): Promise<ListResult<WPPost>> {
  return page(ARTICLES.filter((p) => p.author === authorId), 6, pageNumber);
}

/** Authors with at least one article, for static generation. */
export function getAllAuthorSlugs(): string[] {
  const ids = new Set(ARTICLES.map((p) => p.author));
  return AUTHORS.filter((a) => ids.has(a.id)).map((a) => a.slug);
}

// ---------- print issues ----------

export async function getIssues(perPage = 50): Promise<ListResult<WPPost>> {
  const res = await getPostsByCategory("issues", { perPage });
  return { ok: true, items: res.items, totalPages: res.totalPages };
}

/** PDF link of the newest print issue, or null. */
export async function getLatestIssuePdf(): Promise<string | null> {
  const res = await getIssues(1);
  return res.items[0]?.acf?.pdf_link || null;
}
