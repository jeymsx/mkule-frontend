import Link from "next/link";
import PostImage from "./PostImage";
import { ArrowLink, Eyebrow, PostMeta, SectionTag } from "./primitives";
import { postAuthorName, postCategory, postHref, postImage, sectionHref, toPlainText, toExcerpt } from "@/lib/format";
import type { WPPost } from "@/lib/types";

/** Section tag with a "View All" link to that section's page. */
export function SectionHeading({ title, className = "" }: { title: string; className?: string }) {
  return (
    <div className={`flex justify-between items-center gap-4 ${className}`}>
      <SectionTag>{title}</SectionTag>
      <ArrowLink href={sectionHref(title)}>View All</ArrowLink>
    </div>
  );
}

/** Image, headline, excerpt and byline stacked; used in the home section grids. */
export function CompactCard({
  post,
  sizes = "(max-width: 640px) 100vw, (max-width: 768px) 50vw, 25vw",
}: {
  post: WPPost;
  sizes?: string;
}) {
  const excerpt = toExcerpt(post.excerpt.rendered);
  return (
    <Link href={postHref(post)} className="group block min-w-0 space-y-4">
      <PostImage
        src={postImage(post)?.source_url}
        alt=""
        sizes={sizes}
        className="aspect-[4/3] rounded-card shadow-raised"
        imgClassName="transition-transform duration-300 ease-out group-hover:scale-105"
      />
      <div className="space-y-3">
        <h3
          className="font-serif font-bold text-lg leading-tight group-hover:text-brand transition-colors duration-150 ease-out [overflow-wrap:anywhere]"
          dangerouslySetInnerHTML={{ __html: post.title.rendered }}
        />
        {excerpt && <p className="text-sm text-muted line-clamp-2 font-normal leading-relaxed">{excerpt}</p>}
        <PostMeta author={postAuthorName(post)} date={post.date} />
      </div>
    </Link>
  );
}

const SIDE_LIST = {
  /** Home page "Latest" sidebar. */
  latest: {
    link: "gap-3 border-line-soft",
    thumb: "col-span-3 rounded-sm",
    img: "grayscale-[0.3] group-hover:grayscale-0 transition-[filter] duration-300 ease-out",
    sizes: "100px",
    text: "col-span-9 space-y-1",
    title: "text-base leading-tight",
    showCategory: true,
  },
  /** Opinion column next to the editorial. */
  opinion: {
    link: "gap-4 border-line-soft",
    thumb: "col-span-4 rounded-card shadow-raised",
    img: "transition-transform duration-300 ease-out group-hover:scale-105",
    sizes: "120px",
    text: "col-span-8 space-y-2",
    title: "text-base leading-snug",
    showCategory: false,
  },
} as const;

/** Thumbnail plus headline row, separated by hairlines. */
export function SideListCard({ post, variant }: { post: WPPost; variant: keyof typeof SIDE_LIST }) {
  const v = SIDE_LIST[variant];
  return (
    <Link
      href={postHref(post)}
      className={`group grid grid-cols-12 items-start border-b pb-6 last:border-0 last:pb-0 ${v.link}`}
    >
      <PostImage
        src={postImage(post)?.source_url}
        alt=""
        sizes={v.sizes}
        className={`aspect-square ${v.thumb}`}
        imgClassName={v.img}
      />
      <div className={`min-w-0 ${v.text}`}>
        {v.showCategory && <Eyebrow className="mb-1">{toPlainText(postCategory(post))}</Eyebrow>}
        <h3
          className={`font-serif font-bold ${v.title} group-hover:text-brand transition-colors duration-150 ease-out line-clamp-2 [overflow-wrap:anywhere]`}
          dangerouslySetInnerHTML={{ __html: post.title.rendered }}
        />
        <PostMeta author={postAuthorName(post)} date={post.date} />
      </div>
    </Link>
  );
}
