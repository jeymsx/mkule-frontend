import type { MetadataRoute } from "next";
import { getAllAuthorSlugs, getAllPostSlugs, getCategories, getRecentPosts } from "@/lib/api";
import { SITE_URL } from "@/lib/format";

export const revalidate = 3600;

const STATIC_PAGES = [
  { path: "", changeFrequency: "daily", priority: 1 },
  { path: "/issues", changeFrequency: "weekly", priority: 0.8 },
  { path: "/about", changeFrequency: "yearly", priority: 0.3 },
  { path: "/editorial-board", changeFrequency: "yearly", priority: 0.3 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.3 },
] as const;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const slugs = getAllPostSlugs();
  const [categories, posts] = await Promise.all([getCategories(), getRecentPosts(Math.max(1, slugs.length))]);

  const modifiedBySlug = new Map(posts.items.map((p) => [p.slug, p.modified ?? p.date]));

  const staticEntries: MetadataRoute.Sitemap = STATIC_PAGES.map(({ path, changeFrequency, priority }) => ({
    url: `${SITE_URL}${path}`,
    changeFrequency,
    priority,
  }));

  const categoryEntries: MetadataRoute.Sitemap = categories.items
    .filter((c) => c.slug !== "issues")
    .map((c) => ({
      url: `${SITE_URL}/category/${c.slug}`,
      changeFrequency: "daily" as const,
      priority: 0.8,
    }));

  const authorEntries: MetadataRoute.Sitemap = getAllAuthorSlugs().map((slug) => ({
    url: `${SITE_URL}/author/${slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.4,
  }));

  const postEntries: MetadataRoute.Sitemap = slugs.map((slug) => {
    const modified = modifiedBySlug.get(slug);
    return {
      url: `${SITE_URL}/news/${encodeURIComponent(slug)}`,
      ...(modified ? { lastModified: new Date(modified) } : {}),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    };
  });

  return [...staticEntries, ...categoryEntries, ...authorEntries, ...postEntries];
}
