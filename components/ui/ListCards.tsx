import Link from "next/link";
import PostImage from "@/components/ui/PostImage";
import { Eyebrow } from "@/components/ui/primitives";
import type { WPPost } from "@/lib/types";
import { formatLongDate, postAuthor, postAuthorName, postHref, postImage, toPlainText } from "@/lib/format";

const HEADLINE_WRAP = "break-words [overflow-wrap:anywhere]";

/**
 * Per-page looks for the list card. Each page keeps the proportions it had
 * before the cards were shared.
 */
const VARIANTS = {
  section: {
    article: "grid md:grid-cols-12 gap-6 pb-12",
    media: "md:col-span-4",
    image: "aspect-[4/3] rounded-lg shadow-sm",
    img: "transition-transform duration-500 ease-out group-hover:scale-105",
    sizes: "(max-width: 768px) 100vw, 260px",
    body: "md:col-span-8 space-y-3",
    headline: "text-2xl",
    excerpt: "text-ink-3 line-clamp-2 font-light tracking-tight",
    byline: "pt-1 flex flex-col gap-0.5",
    author: "text-muted",
  },
  author: {
    article: "grid md:grid-cols-12 gap-8 pb-12",
    media: "md:col-span-4",
    image: "aspect-[4/3] rounded-sm shadow-sm",
    img: "transition-transform duration-500 ease-out group-hover:scale-105",
    sizes: "(max-width: 768px) 100vw, 300px",
    body: "md:col-span-8 space-y-3",
    headline: "text-2xl md:text-3xl",
    excerpt: "text-muted line-clamp-2 font-light",
    byline: "pt-2 flex flex-col gap-1",
    author: "text-ink-soft",
  },
  search: {
    article: "flex flex-col md:flex-row gap-6 md:gap-10 pb-10",
    media: "md:w-[35%] shrink-0",
    image: "aspect-[16/10] rounded-md shadow-sm",
    img: "grayscale-[0.3] transition-[transform,filter] duration-400 ease-out group-hover:grayscale-0 group-hover:scale-105",
    sizes: "(max-width: 768px) 100vw, 340px",
    body: "flex-1 flex flex-col justify-center space-y-2.5",
    headline: "text-2xl md:text-3xl",
    excerpt: "text-ink-3 line-clamp-2 md:line-clamp-3 font-normal tracking-tight max-w-2xl",
    byline: "pt-2",
    author: "text-ink-soft",
  },
} as const;

/** "/ Author" byline, linked to the author page when there is one. */
function Byline({ post, linked, className }: { post: WPPost; linked: boolean; className: string }) {
  const name = toPlainText(postAuthorName(post));
  const slug = postAuthor(post)?.slug;
  const classes = `text-[10px] font-bold uppercase tracking-tighter break-words [overflow-wrap:anywhere] ${className}`;

  return linked && slug ? (
    <Link href={`/author/${slug}`} className={`${classes} hover:text-brand transition-colors duration-200`}>
      / {name}
    </Link>
  ) : (
    <p className={classes}>/ {name}</p>
  );
}

/** Story row used by the section, author and search listings. */
export function PostListItem({
  post,
  eyebrow,
  variant = "section",
  showAuthorLink = true,
}: {
  post: WPPost;
  eyebrow: string;
  variant?: keyof typeof VARIANTS;
  showAuthorLink?: boolean;
}) {
  const v = VARIANTS[variant];
  const href = postHref(post);
  const excerpt = toPlainText(post.excerpt.rendered);
  const date = (
    <time
      dateTime={post.date}
      className={`text-[10px] uppercase tracking-tighter text-subtle ${
        variant === "search" ? "font-sans font-bold whitespace-nowrap" : "font-medium"
      }`}
    >
      {formatLongDate(post.date)}
    </time>
  );

  return (
    <article className={`group border-b border-line-soft last:border-0 ${v.article}`}>
      <div className={`min-w-0 ${v.media}`}>
        <Link href={href} tabIndex={-1} aria-hidden="true" className="block">
          <PostImage src={postImage(post)?.source_url} alt="" sizes={v.sizes} className={v.image} imgClassName={v.img} />
        </Link>
      </div>

      <div className={`min-w-0 ${v.body}`}>
        {variant === "search" ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Eyebrow className="min-w-0 break-words">{eyebrow}</Eyebrow>
            <div aria-hidden="true" className="h-px w-6 bg-line" />
            {date}
          </div>
        ) : (
          <Eyebrow className="break-words">{eyebrow}</Eyebrow>
        )}

        <h2
          className={`font-serif font-bold leading-tight group-hover:text-brand transition-colors ${HEADLINE_WRAP} ${v.headline}`}
        >
          <Link href={href}>{toPlainText(post.title.rendered)}</Link>
        </h2>

        {excerpt && <p className={`text-sm leading-relaxed break-words ${v.excerpt}`}>{excerpt}</p>}

        <div className={v.byline}>
          <Byline post={post} linked={showAuthorLink} className={v.author} />
          {variant !== "search" && date}
        </div>
      </div>
    </article>
  );
}

/** Small card for "More from this section" under an article. */
export function RelatedCard({ post }: { post: WPPost }) {
  const href = postHref(post);
  const excerpt = toPlainText(post.excerpt.rendered);

  return (
    <article className="group min-w-0 space-y-4">
      <Link href={href} tabIndex={-1} aria-hidden="true" className="block">
        <PostImage
          src={postImage(post)?.source_url}
          alt=""
          sizes="(max-width: 768px) 100vw, 280px"
          className="aspect-[4/3] rounded-sm shadow-sm"
          imgClassName="transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </Link>

      <div className="space-y-2">
        <h3
          className={`font-serif font-bold text-lg leading-snug group-hover:text-brand transition-colors line-clamp-3 ${HEADLINE_WRAP}`}
        >
          <Link href={href}>{toPlainText(post.title.rendered)}</Link>
        </h3>

        {excerpt && <p className="text-muted line-clamp-2 font-light leading-snug mt-2 break-words">{excerpt}</p>}

        <div className="pt-2 flex flex-col gap-0.5">
          <p className="text-[9px] font-bold uppercase tracking-tighter text-ink-soft break-words [overflow-wrap:anywhere]">
            / {toPlainText(postAuthorName(post))}
          </p>
          <time dateTime={post.date} className="text-[9px] font-medium uppercase tracking-tighter text-subtle">
            {formatLongDate(post.date)}
          </time>
        </div>
      </div>
    </article>
  );
}
