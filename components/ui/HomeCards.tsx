import Link from "next/link";
import PostImage from "./PostImage";
import { ArrowLink, Eyebrow, PostMeta } from "./primitives";
import { postAuthorName, postCategory, postHref, postImage, toExcerpt, toPlainText } from "@/lib/format";
import type { WPPost } from "@/lib/types";

/**
 * Newspaper section header: a heavy rule on top, the section name in the
 * headline serif, and a link to everything in that section.
 */
export function SectionHeading({
  title,
  href,
  linkLabel = "View All",
  id,
  className = "",
}: {
  title: string;
  href: string;
  linkLabel?: string;
  id?: string;
  className?: string;
}) {
  return (
    <div className={`flex items-baseline justify-between gap-4 border-t-2 border-ink pt-3 ${className}`}>
      <h2 id={id} className="font-serif font-black text-2xl leading-tight tracking-tight text-ink">
        {title}
      </h2>
      <ArrowLink href={href}>{linkLabel}</ArrowLink>
    </div>
  );
}

/** A section's lead story: image, headline, excerpt and byline. */
export function SectionLead({ post }: { post: WPPost }) {
  const excerpt = toExcerpt(post.excerpt.rendered);
  return (
    <article className="group min-w-0 space-y-4">
      <Link href={postHref(post)} tabIndex={-1} aria-hidden="true" className="block">
        <PostImage
          src={postImage(post)?.source_url}
          alt=""
          sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="aspect-[4/3] rounded-card shadow-raised"
          imgClassName="transition-transform duration-300 ease-out group-hover:scale-105"
        />
      </Link>
      <div className="space-y-3">
        <Link href={postHref(post)} className="block py-2 -my-2">
          <h3
            className="font-serif font-bold text-xl leading-snug group-hover:text-brand transition-colors duration-150 ease-out [overflow-wrap:anywhere]"
            dangerouslySetInnerHTML={{ __html: post.title.rendered }}
          />
        </Link>
        {excerpt && <p className="text-sm text-muted line-clamp-3 leading-relaxed [overflow-wrap:anywhere]">{excerpt}</p>}
        <PostMeta author={postAuthorName(post)} date={post.date} />
      </div>
    </article>
  );
}

/** More headlines under a section lead, text only. */
export function SectionMore({ posts }: { posts: WPPost[] }) {
  if (posts.length === 0) return null;
  return (
    <ul className="mt-6 border-t border-line-soft">
      {posts.map((post) => (
        <li key={post.id} className="border-b border-line-soft">
          <Link href={postHref(post)} className="group block py-4">
            <h3
              className="font-serif font-bold text-base leading-snug group-hover:text-brand transition-colors duration-150 ease-out line-clamp-2 [overflow-wrap:anywhere]"
              dangerouslySetInnerHTML={{ __html: post.title.rendered }}
            />
            <PostMeta author={postAuthorName(post)} date={post.date} className="mt-2" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Thumbnail plus headline row for the home page "Latest" list. */
export function SideListCard({ post }: { post: WPPost }) {
  return (
    <Link
      href={postHref(post)}
      className="group grid grid-cols-12 items-start gap-3 border-b border-line-soft pb-6 last:border-0 last:pb-0"
    >
      <PostImage
        src={postImage(post)?.source_url}
        alt=""
        sizes="100px"
        className="aspect-square col-span-3 rounded-sm"
        imgClassName="grayscale-[0.3] group-hover:grayscale-0 transition-[filter] duration-300 ease-out"
      />
      <div className="min-w-0 col-span-9 space-y-1">
        <Eyebrow className="mb-1">{toPlainText(postCategory(post))}</Eyebrow>
        <h3
          className="font-serif font-bold text-base leading-tight group-hover:text-brand transition-colors duration-150 ease-out line-clamp-2 [overflow-wrap:anywhere]"
          dangerouslySetInnerHTML={{ __html: post.title.rendered }}
        />
        <PostMeta author={postAuthorName(post)} date={post.date} />
      </div>
    </Link>
  );
}
