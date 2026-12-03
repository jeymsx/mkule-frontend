// Static snapshot of the WordPress backend (see scripts/snapshot-wp.mjs),
// with byline overrides from content/bylines.json applied.
import postsJson from "@/content/posts.json";
import categoriesJson from "@/content/categories.json";
import usersJson from "@/content/users.json";
import bylines from "@/content/bylines.json";
import type { WPAuthor, WPCategory, WPPost } from "./types";

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

const bylineAuthors: WPAuthor[] = bylines.authors;
const bylineBySlug = new Map(bylineAuthors.map((a) => [a.slug, a]));
const bylineForPost = bylines.posts as Record<string, string>;

export const AUTHORS: WPAuthor[] = [...(usersJson as WPAuthor[]), ...bylineAuthors];

export const CATEGORIES: WPCategory[] = (categoriesJson as WPCategory[]).filter((c) => c.slug !== "uncategorized");

export const POSTS: WPPost[] = (postsJson as WPPost[])
  .map((raw) => {
    // WordPress stores some slugs percent-encoded (e.g. "%e2%82%b1" for ₱); routes receive them decoded.
    const post = { ...raw, slug: safeDecode(raw.slug) };
    const override = bylineBySlug.get(bylineForPost[String(post.id)]);
    if (!override) return post;
    return {
      ...post,
      author: override.id,
      _embedded: { ...post._embedded, author: [{ id: override.id, name: override.name, slug: override.slug }] },
    };
  })
  .sort((a, b) => b.date.localeCompare(a.date));
