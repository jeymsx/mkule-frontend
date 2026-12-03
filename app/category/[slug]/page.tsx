import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Pagination, { parsePage } from "@/components/Pagination";
import { PostListItem } from "@/components/ui/ListCards";
import { EmptyState, LoadError, PageHeader, TextLink } from "@/components/ui/primitives";
import { getCategory, getLatestPosts, getPostsByCategory } from "@/lib/api";
import type { WPPost } from "@/lib/types";
import { postHref, toPlainText } from "@/lib/format";

const PER_PAGE = 6;

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string | string[] }>;
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const res = await getCategory(slug);
  const name = res.ok && res.data ? toPlainText(res.data.name) : undefined;
  return name ? { title: name, description: `Latest ${name} stories from The Manila Collegian.` } : {};
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const page = parsePage((await searchParams).page);
  const basePath = `/category/${slug}`;

  const [res, recent] = await Promise.all([
    getPostsByCategory(slug, { perPage: PER_PAGE, page }),
    getLatestPosts(5),
  ]);

  if (!res.ok) {
    // WordPress answers an out-of-range page with an error; tell that apart from a real outage.
    if (page > 1) {
      const first = await getPostsByCategory(slug, { perPage: PER_PAGE, page: 1 });
      if (first.ok) notFound();
    }
    return (
      <main className="max-w-7xl mx-auto px-6 py-16">
        <PageHeader title={slug.replace(/-/g, " ")} />
        <LoadError />
      </main>
    );
  }
  if (!res.category) notFound();

  const name = toPlainText(res.category.name);
  const posts: WPPost[] = res.items;

  return (
    <main className="max-w-7xl mx-auto px-6 py-16">
      <PageHeader title={name} />

      <div className="grid lg:grid-cols-12 gap-16">
        <div className="lg:col-span-8 min-w-0">
          {posts.length > 0 ? (
            <div className="space-y-12">
              {posts.map((post) => (
                <PostListItem key={post.id} post={post} eyebrow={name} variant="section" />
              ))}
            </div>
          ) : page > 1 ? (
            <EmptyState title="No more stories on this page." action={<TextLink href={basePath}>Back to Page 1</TextLink>} />
          ) : (
            <EmptyState
              title={`No stories in ${name} yet.`}
              action={<TextLink href="/">Return to Homepage</TextLink>}
            />
          )}

          <div className="mt-12">
            <Pagination currentPage={page} totalPages={res.totalPages} basePath={basePath} />
          </div>
        </div>

        {recent.ok && recent.items.length > 0 && (
          <aside aria-labelledby="recent-heading" className="lg:col-span-4 min-w-0">
            <div className="sticky top-28 space-y-12">
              <section>
                <h2
                  id="recent-heading"
                  className="text-[10px] font-black uppercase tracking-[0.2em] text-brand mb-6"
                >
                  Recent Stories
                </h2>
                <div className="space-y-6">
                  {recent.items.map((post) => (
                    <h3
                      key={post.id}
                      className="font-serif font-bold text-sm leading-snug break-words [overflow-wrap:anywhere]"
                    >
                      <Link href={postHref(post)} className="block hover:text-brand transition-colors">
                        {toPlainText(post.title.rendered)}
                      </Link>
                    </h3>
                  ))}
                </div>
              </section>
            </div>
          </aside>
        )}
      </div>
    </main>
  );
}
