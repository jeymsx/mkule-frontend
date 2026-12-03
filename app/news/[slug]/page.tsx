import type { Metadata } from "next";
import type { ReactElement } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReadingProgress from "@/components/ReadingProgress";
import PostImage from "@/components/ui/PostImage";
import { RelatedCard } from "@/components/ui/ListCards";
import { EmptyState, Rule, SectionTag } from "@/components/ui/primitives";
import { getAllPostSlugs, getPost, getRelatedPosts } from "@/lib/api";
import type { WPPost } from "@/lib/types";
import {
  SITE_URL,
  formatLongDate,
  formatTime,
  postAuthor,
  postAuthorName,
  postCategory,
  postHref,
  postImage,
  readingTime,
  toPlainText,
} from "@/lib/format";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getAllPostSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const res = await getPost(slug);
  if (!res.ok) return {};
  if (!res.data) return { title: "Article not found" };

  const post = res.data;
  const title = toPlainText(post.title.rendered);
  const description = toPlainText(post.excerpt.rendered).slice(0, 160);
  const img = postImage(post)?.source_url;

  return {
    title,
    description,
    alternates: { canonical: `/news/${slug}` },
    openGraph: {
      type: "article",
      title,
      description,
      publishedTime: post.date,
      url: `/news/${slug}`,
      images: img ? [img] : [],
    },
  };
}

export default async function Article({ params }: Props) {
  const { slug } = await params;
  const res = await getPost(slug);

  if (!res.ok) {
    return (
      <main className="max-w-4xl mx-auto px-6 py-16">
        <EmptyState tone="error" title="We couldn't load this article.">
          The newsroom server isn&apos;t responding right now. Please try again in a few minutes.
        </EmptyState>
      </main>
    );
  }
  if (!res.data) notFound();

  const post: WPPost = res.data;

  // Tag and related posts come from the same category so they always match.
  const term = post._embedded?.["wp:term"]?.[0]?.[0];
  const categoryId = term?.id ?? post.categories?.[0];
  const related = categoryId ? await getRelatedPosts(categoryId, post.id) : null;
  const category = toPlainText(postCategory(post));

  const authorName = toPlainText(postAuthorName(post));
  const authorSlug = postAuthor(post)?.slug;
  const initial = Array.from(authorName)[0]?.toUpperCase() ?? "S";

  const articleUrl = `${SITE_URL}${postHref(post)}`;
  const encodedUrl = encodeURIComponent(articleUrl);

  const media = postImage(post);
  const body = post.content?.rendered ?? "";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: toPlainText(post.title.rendered),
    image: media?.source_url ? [media.source_url] : [],
    datePublished: new Date(post.date).toISOString(),
    dateModified: new Date(post.modified ?? post.date).toISOString(),
    author: [{ "@type": "Person", name: authorName }],
    publisher: {
      "@type": "Organization",
      name: "The Manila Collegian",
      logo: { "@type": "ImageObject", url: `${SITE_URL}/logo-header.png` },
    },
    description: toPlainText(post.excerpt.rendered).slice(0, 160),
    url: articleUrl,
    mainEntityOfPage: articleUrl,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />

      <ReadingProgress />

      <main className="max-w-4xl mx-auto px-6 py-16">
        <div className="flex flex-wrap items-center gap-3 gap-y-2 mb-6">
          <SectionTag as="span" size="md">
            {category}
          </SectionTag>
          <Rule className="bg-line-soft" />
          <div className="ml-auto flex flex-col items-end min-w-0 text-right">
            <time
              dateTime={post.date}
              className="text-[10px] font-sans font-bold uppercase tracking-widest text-subtle"
            >
              {formatLongDate(post.date)} • {formatTime(post.date)} PHT
            </time>
            <span className="text-[10px] font-sans font-black uppercase tracking-tighter text-brand">
              {readingTime(post.content?.rendered)} min read
            </span>
          </div>
        </div>

        <div className="mb-10">
          {post.acf?.kicker && (
            <p className="text-xs md:text-sm font-sans font-bold uppercase tracking-[0.15em] text-muted mb-4 break-words [overflow-wrap:anywhere]">
              {toPlainText(post.acf.kicker)}
            </p>
          )}

          <h1
            className="text-4xl md:text-6xl font-serif font-black leading-[1.05] tracking-tight break-words [overflow-wrap:anywhere]"
            dangerouslySetInnerHTML={{ __html: post.title.rendered }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-4 py-6 border-y border-line-soft mb-12">
          <div className="flex items-center gap-3 min-w-0 flex-1">
            <div
              aria-hidden="true"
              className="w-10 h-10 shrink-0 rounded-full bg-wash flex items-center justify-center font-serif italic text-brand font-bold border border-line"
            >
              {initial}
            </div>
            <div className="flex flex-col justify-center min-w-0">
              <p className="text-[10px] font-sans font-black uppercase tracking-widest text-subtle leading-none mb-1">
                Written By
              </p>
              {authorSlug ? (
                <Link
                  href={`/author/${authorSlug}`}
                  className="font-serif font-bold text-base leading-snug text-ink-soft break-words [overflow-wrap:anywhere] hover:text-brand transition-colors duration-200"
                >
                  {authorName}
                </Link>
              ) : (
                <p className="font-serif font-bold text-base leading-snug text-ink-soft break-words [overflow-wrap:anywhere]">
                  {authorName}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden sm:block text-[10px] font-sans font-black uppercase tracking-widest text-subtle">
              Share
            </span>
            <div className="flex gap-2">
              <ShareButton platform="facebook" url={`https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`} />
              <ShareButton platform="x" url={`https://twitter.com/intent/tweet?url=${encodedUrl}`} />
            </div>
          </div>
        </div>

        {media && (
          <figure className="mb-20">
            <PostImage
              src={media.source_url}
              alt={toPlainText(media.alt_text)}
              priority
              sizes="(max-width: 896px) 100vw, 848px"
              className="aspect-[16/9] rounded-2xl shadow-sm"
            />
            {media.caption?.rendered && (
              <figcaption
                className="mt-4 text-xs font-sans font-medium text-muted leading-relaxed border-l border-line pl-4 break-words"
                dangerouslySetInnerHTML={{ __html: media.caption.rendered }}
              />
            )}
          </figure>
        )}

        {/* Image-only posts (Grafx, photo essays) legitimately have no body. */}
        {body.trim() && <article className="article-content" dangerouslySetInnerHTML={{ __html: body }} />}

        <div className="mt-16 pt-8 border-t border-line-soft">
          <p className="text-[10px] font-sans font-black uppercase tracking-widest text-subtle mb-4 text-center">
            End of Article
          </p>
          <div className="flex justify-center">
            <div aria-hidden="true" className="h-1 w-12 bg-brand rounded-full" />
          </div>
        </div>

        {related?.ok && related.items.length > 0 && (
          <section aria-labelledby="related-heading" className="mt-24 pt-12 border-t border-line-soft">
            <h2 id="related-heading" className="text-xs font-black uppercase tracking-[0.2em] text-subtle mb-10">
              More from this section
            </h2>
            <div className="grid md:grid-cols-3 gap-10">
              {related.items.map((p: WPPost) => (
                <RelatedCard key={p.id} post={p} />
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  );
}

type SharePlatform = "facebook" | "x";

const SHARE_LABELS: Record<SharePlatform, string> = {
  facebook: "Share on Facebook",
  x: "Share on X",
};

const SHARE_ICONS: Record<SharePlatform, ReactElement> = {
  facebook: (
    <svg aria-hidden="true" focusable="false" fill="currentColor" viewBox="0 0 24 24" className="w-3.5 h-3.5">
      <path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z" />
    </svg>
  ),
  x: (
    <svg aria-hidden="true" focusable="false" fill="currentColor" viewBox="0 0 24 24" className="w-3.5 h-3.5">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  ),
};

function ShareButton({ platform, url }: { platform: SharePlatform; url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${SHARE_LABELS[platform]} (opens in a new tab)`}
      className="w-9 h-9 rounded-full border border-line flex items-center justify-center text-subtle hover:text-brand hover:border-brand transition-[color,border-color,transform] duration-200 ease-out active:scale-[0.97]"
    >
      {SHARE_ICONS[platform]}
    </a>
  );
}
