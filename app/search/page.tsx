import type { Metadata } from "next";
import Link from "next/link";
import Pagination, { parsePage } from "@/components/Pagination";
import { PostListItem } from "@/components/ui/ListCards";
import { EmptyState, LoadError, SectionTag, TextLink } from "@/components/ui/primitives";
import { searchPosts } from "@/lib/api";
import type { WPPost } from "@/lib/types";
import { postCategory, toPlainText } from "@/lib/format";

type SearchParams = Promise<{ q?: string | string[]; page?: string | string[]; order?: string | string[] }>;

const normaliseQuery = (q: string | string[] | undefined) => (typeof q === "string" ? q.trim() : "");

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }): Promise<Metadata> {
  const q = normaliseQuery((await searchParams).q);
  return {
    title: q ? `Search results for "${q}"` : "Search",
    description: q ? `Stories matching "${q}" from The Manila Collegian.` : "Search the archive of The Manila Collegian.",
    robots: { index: false, follow: true },
  };
}

const SORT_LINK =
  "px-3 py-1 text-[10px] font-sans font-black uppercase tracking-tight rounded-sm transition-[color,background-color,transform] duration-200 ease-out active:scale-[0.97]";

export default async function SearchPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const query = normaliseQuery(params.q);
  const order = params.order === "asc" ? "asc" : "desc";
  const page = parsePage(params.page);

  const newestHref = `/search?q=${encodeURIComponent(query)}`;
  const oldestHref = `${newestHref}&order=asc`;
  const basePath = order === "asc" ? oldestHref : newestHref;

  const res = query ? await searchPosts(query, page, order) : null;
  const hasResults = !!res?.ok && res.items.length > 0;

  return (
    <main className="max-w-5xl mx-auto px-6 py-16">
      <header className="mb-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-line-soft pb-6">
          {query ? (
            <div className="flex flex-wrap items-center gap-4 min-w-0">
              <SectionTag as="span">Search</SectionTag>
              <div className="flex flex-wrap items-baseline gap-x-2 min-w-0">
                <span className="text-[11px] font-sans font-bold uppercase tracking-widest text-subtle">Results for</span>
                <h1 className="text-lg font-serif font-bold italic text-ink-soft leading-snug min-w-0 break-words [overflow-wrap:anywhere]">
                  &ldquo;{query}&rdquo;
                </h1>
              </div>
            </div>
          ) : (
            <SectionTag as="h1">Search</SectionTag>
          )}

          {hasResults && (
            <nav aria-label="Sort results" className="flex items-center gap-2">
              <div className="flex bg-wash-strong p-1 rounded-md">
                <Link
                  href={newestHref}
                  aria-current={order === "desc" ? "true" : undefined}
                  className={`${SORT_LINK} ${order === "desc" ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}
                >
                  Newest
                </Link>
                <Link
                  href={oldestHref}
                  aria-current={order === "asc" ? "true" : undefined}
                  className={`${SORT_LINK} ${order === "asc" ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}
                >
                  Oldest
                </Link>
              </div>
            </nav>
          )}
        </div>
      </header>

      {!res ? (
        <EmptyState title="Search the archive">
          Use the search button in the header to find stories by keyword.
        </EmptyState>
      ) : !res.ok ? (
        page > 1 ? (
          <EmptyState
            title="No more results on this page."
            action={<TextLink href={basePath}>Back to Page 1</TextLink>}
          />
        ) : (
          <LoadError what="search results" />
        )
      ) : res.items.length === 0 ? (
        <EmptyState
          title={`No stories match "${query}".`}
          className="[overflow-wrap:anywhere]"
          action={<TextLink href="/">Return to Homepage</TextLink>}
        >
          Try a different or shorter keyword.
        </EmptyState>
      ) : (
        <>
          <div className="space-y-10">
            {res.items.map((post: WPPost) => (
              <PostListItem key={post.id} post={post} eyebrow={toPlainText(postCategory(post))} variant="search" />
            ))}
          </div>

          <div className="mt-16">
            <Pagination currentPage={page} totalPages={res.totalPages} basePath={basePath} />
          </div>
        </>
      )}
    </main>
  );
}
