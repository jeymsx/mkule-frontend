import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReadingProgress from "@/components/ReadingProgress";
import PostImage from "@/components/ui/PostImage";
import { RelatedCard } from "@/components/ui/ListCards";
import { FacebookIcon, XIcon } from "@/components/ui/icons";
import {
  EmptyState,
  Kicker,
  PageContainer,
  Rule,
  SectionTag,
  iconButtonClass,
  kickerClass,
} from "@/components/ui/primitives";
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
  toExcerpt,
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
  const description = toExcerpt(post.excerpt.rendered).slice(0, 160);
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
      <PageContainer width="reading">
        <EmptyState tone="error" title="We couldn't load this article.">
          The newsroom server isn&apos;t responding right now. Please try again in a few minutes.
        </EmptyState>
      </PageContainer>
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
    description: toExcerpt(post.excerpt.rendered).slice(0, 160),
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

      <PageContainer width="reading">
        <div className="flex flex-wrap items-center gap-3 gap-y-2 mb-6">
          <SectionTag as="span" size="md">
            {category}
          </SectionTag>
          <Rule className="bg-line-soft" />
          <div className="ml-auto flex flex-col items-end min-w-0 text-right">
            <time dateTime={post.date} className={`${kickerClass} text-muted`}>
              {formatLongDate(post.date)} • {formatTime(post.date)} PHT
            </time>
            <Kicker as="span" tone="brand">
              {readingTime(post.content?.rendered)} min read
            </Kicker>
          </div>
        </div>

        <div className="mb-10">
          {post.acf?.kicker && (
            <p className="text-xs md:text-sm font-sans font-bold uppercase tracking-widest text-muted mb-4 break-words [overflow-wrap:anywhere]">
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
              <Kicker className="leading-none mb-1">Written By</Kicker>
              {authorSlug ? (
                <Link
                  href={`/author/${authorSlug}`}
                  className="hit-area font-serif font-bold text-base leading-snug text-ink-soft break-words [overflow-wrap:anywhere] hover:text-brand transition-colors duration-150"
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
            <Kicker as="span" className="hidden sm:block">
              Share
            </Kicker>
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
              className="aspect-[16/9] rounded-card shadow-raised"
            />
            {media.caption?.rendered && (
              <figcaption
                className="mt-4 text-xs font-sans font-normal text-muted leading-relaxed border-l border-line pl-4 break-words"
                dangerouslySetInnerHTML={{ __html: media.caption.rendered }}
              />
            )}
          </figure>
        )}

        {/* Image-only posts (Grafx, photo essays) legitimately have no body. */}
        {body.trim() && <article className="article-content" dangerouslySetInnerHTML={{ __html: body }} />}

        <div className="mt-16 pt-8 border-t border-line-soft">
          <Kicker className="mb-4 text-center">End of Article</Kicker>
          <div className="flex justify-center">
            <div aria-hidden="true" className="h-1 w-12 bg-brand rounded-full" />
          </div>
        </div>

        {related?.ok && related.items.length > 0 && (
          <section aria-labelledby="related-heading" className="mt-24 pt-12 border-t border-line-soft">
            <Kicker as="h2" id="related-heading" className="mb-10">
              More from this section
            </Kicker>
            <div className="grid md:grid-cols-3 gap-10">
              {related.items.map((p: WPPost) => (
                <RelatedCard key={p.id} post={p} />
              ))}
            </div>
          </section>
        )}
      </PageContainer>
    </>
  );
}

type SharePlatform = "facebook" | "x";

const SHARE_LABELS: Record<SharePlatform, string> = {
  facebook: "Share on Facebook",
  x: "Share on X",
};

const SHARE_ICONS: Record<SharePlatform, typeof FacebookIcon> = {
  facebook: FacebookIcon,
  x: XIcon,
};

function ShareButton({ platform, url }: { platform: SharePlatform; url: string }) {
  const Icon = SHARE_ICONS[platform];
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${SHARE_LABELS[platform]} (opens in a new tab)`}
      className={iconButtonClass("outline")}
    >
      <Icon size="sm" />
    </a>
  );
}
