import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Pagination, { parsePage } from "@/components/Pagination";
import { PostListItem } from "@/components/ui/ListCards";
import { EmptyState, Kicker, LoadError, PageContainer, TextLink } from "@/components/ui/primitives";
import { getAuthor, getPostsByAuthor } from "@/lib/api";
import type { WPAuthor, WPPost } from "@/lib/types";
import { postCategory, toPlainText } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const res = await getAuthor(slug);
  if (!res.ok) return {};
  if (!res.data) return { title: "Author not found" };

  const name = toPlainText(res.data.name);
  return pageMetadata({
    title: name,
    description: toPlainText(res.data.description) || `Articles written by ${name} for The Manila Collegian.`,
    path: `/author/${slug}`,
  });
}

export default async function AuthorPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const page = parsePage((await searchParams).page);
  const basePath = `/author/${slug}`;

  const res = await getAuthor(slug);
  if (!res.ok) {
    return (
      <PageContainer width="list">
        <LoadError what="author profile" />
      </PageContainer>
    );
  }
  if (!res.data) notFound();

  const author: WPAuthor = res.data;
  const name = toPlainText(author.name);
  const description = toPlainText(author.description);

  const posts = await getPostsByAuthor(author.id, page);
  // WordPress answers an out-of-range page with an error; tell that apart from a real outage.
  if (!posts.ok && page > 1) {
    const first = await getPostsByAuthor(author.id, 1);
    if (first.ok) notFound();
  }

  return (
    <PageContainer width="list">
      <header className="mb-16 border-b border-line pb-6">
        <div className="flex flex-col gap-1">
          <Kicker tone="brand">{author.slug === "editorial-board" ? "Unsigned editorials" : "Staff Writer"}</Kicker>
          <h1 className="text-4xl md:text-5xl font-serif font-black uppercase leading-tight tracking-tight break-words [overflow-wrap:anywhere] [text-wrap:balance]">
            {name}
          </h1>
          {description && (
            <p className="mt-4 text-muted max-w-xl font-normal leading-relaxed italic text-sm break-words">
              {description}
            </p>
          )}
        </div>
      </header>

      <div className="space-y-12">
        {!posts.ok ? (
          <LoadError />
        ) : posts.items.length === 0 ? (
          page > 1 ? (
            <EmptyState title="No more stories on this page." action={<TextLink href={basePath}>Back to Page 1</TextLink>} />
          ) : (
            <EmptyState title={`${name} hasn't published any stories yet.`} />
          )
        ) : (
          <>
            {posts.items.map((post: WPPost) => (
              <PostListItem
                key={post.id}
                post={post}
                eyebrow={toPlainText(postCategory(post))}
                variant="author"
                showAuthorLink={false}
              />
            ))}
            <Pagination currentPage={page} totalPages={posts.totalPages} basePath={basePath} />
          </>
        )}
      </div>
    </PageContainer>
  );
}
