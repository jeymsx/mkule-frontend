import type { ListResult, WPAuthor, WPCategory, WPPost } from "./types";

const WP_URL = process.env.NEXT_PUBLIC_WP_URL;
const API = `${WP_URL}/wp-json/wp/v2`;

const POSTS_TTL = 60;
const TAXONOMY_TTL = 3600;
const TIMEOUT_MS = 10_000;

/** Single-item lookup: `data: null` means "not found", `ok: false` means the request failed. */
export type ItemResult<T> = { ok: true; data: T | null } | { ok: false };

type FetchOptions = { revalidate?: number; noStore?: boolean };

interface WPResponse<T> {
  data: T;
  totalPages: number;
}

/**
 * Fetch JSON from the WordPress API. Returns null on any failure
 * (missing env var, network error, timeout, non-2xx, bad JSON) so pages
 * can render an error state instead of crashing.
 */
async function wp<T>(path: string, { revalidate = POSTS_TTL, noStore }: FetchOptions = {}): Promise<WPResponse<T> | null> {
  if (!WP_URL) return null;
  try {
    const res = await fetch(`${API}${path}`, {
      ...(noStore ? { cache: "no-store" as const } : { next: { revalidate } }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as T;
    const totalPages = Number(res.headers.get("X-WP-TotalPages")) || 1;
    return { data, totalPages };
  } catch {
    return null;
  }
}

function list<T>(res: WPResponse<unknown> | null): ListResult<T> {
  if (!res || !Array.isArray(res.data)) return { ok: false, items: [], totalPages: 0 };
  return { ok: true, items: res.data as T[], totalPages: res.totalPages };
}

const q = (params: Record<string, string | number | undefined>) =>
  Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== "")
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
    .join("&");

// ---------- categories ----------

export async function getCategory(slug: string): Promise<ItemResult<WPCategory>> {
  const res = await wp<WPCategory[]>(`/categories?${q({ slug })}`, { revalidate: TAXONOMY_TTL });
  if (!res || !Array.isArray(res.data)) return { ok: false };
  return { ok: true, data: res.data[0] ?? null };
}

export async function getCategories(): Promise<ListResult<WPCategory>> {
  return list(await wp(`/categories?per_page=100`, { revalidate: TAXONOMY_TTL }));
}

// ---------- posts ----------

/** Latest posts across every section except print issues. */
export async function getLatestPosts(perPage = 10): Promise<ListResult<WPPost>> {
  const issues = await getCategory("issues");
  const exclude = issues.ok ? issues.data?.id : undefined;
  return list(await wp(`/posts?_embed&${q({ per_page: perPage, categories_exclude: exclude })}`));
}

export async function getPostsByCategory(
  slug: string,
  { perPage = 4, page = 1 }: { perPage?: number; page?: number } = {}
): Promise<ListResult<WPPost> & { category: WPCategory | null }> {
  const cat = await getCategory(slug);
  if (!cat.ok) return { ok: false, items: [], totalPages: 0, category: null };
  if (!cat.data) return { ok: true, items: [], totalPages: 0, category: null };
  const posts = list<WPPost>(await wp(`/posts?_embed&${q({ categories: cat.data.id, per_page: perPage, page })}`));
  return { ...posts, category: cat.data };
}

export async function getPost(slug: string): Promise<ItemResult<WPPost>> {
  const res = await wp<WPPost[]>(`/posts?_embed&${q({ slug })}`);
  if (!res || !Array.isArray(res.data)) return { ok: false };
  return { ok: true, data: res.data[0] ?? null };
}

export async function getRelatedPosts(categoryId: number, excludeId: number): Promise<ListResult<WPPost>> {
  return list(await wp(`/posts?_embed&${q({ categories: categoryId, per_page: 3, exclude: excludeId })}`));
}

export async function searchPosts(query: string, page: number, order: "asc" | "desc"): Promise<ListResult<WPPost>> {
  return list(await wp(`/posts?_embed&${q({ search: query, per_page: 10, page, order })}`, { noStore: true }));
}

/** Recent posts without embeds, for the RSS feed and sitemap. */
export async function getRecentPosts(perPage: number, { embed = false } = {}): Promise<ListResult<WPPost>> {
  return list(await wp(`/posts?${embed ? "_embed&" : ""}${q({ per_page: perPage })}`, { revalidate: TAXONOMY_TTL }));
}

// ---------- authors ----------

export async function getAuthor(slug: string): Promise<ItemResult<WPAuthor>> {
  const res = await wp<WPAuthor[]>(`/users?${q({ slug })}`, { revalidate: TAXONOMY_TTL });
  if (!res || !Array.isArray(res.data)) return { ok: false };
  return { ok: true, data: res.data[0] ?? null };
}

export async function getPostsByAuthor(authorId: number, page: number): Promise<ListResult<WPPost>> {
  return list(await wp(`/posts?_embed&${q({ author: authorId, per_page: 6, page })}`));
}

// ---------- print issues ----------

export async function getIssues(perPage = 50): Promise<ListResult<WPPost>> {
  const res = await getPostsByCategory("issues", { perPage });
  return res.ok ? { ok: true, items: res.items, totalPages: res.totalPages } : res;
}

/** PDF link of the newest print issue, or null. */
export async function getLatestIssuePdf(): Promise<string | null> {
  const res = await getIssues(1);
  return res.items[0]?.acf?.pdf_link || null;
}
