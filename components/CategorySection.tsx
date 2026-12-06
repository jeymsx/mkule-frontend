import Link from "next/link";
import PostImage from "@/components/ui/PostImage";
import { PostMeta } from "@/components/ui/primitives";
import { CompactCard, SectionHeading, SideListCard } from "@/components/ui/HomeCards";
import { postAuthorName, postHref, postImage, toPlainText } from "@/lib/format";
import type { WPPost } from "@/lib/types";

interface CategorySectionProps {
  title: string;
  secondaryTitle?: string;
  posts: WPPost[];
  secondaryPosts?: WPPost[];
  layout?: "editorial" | "split" | "news";
}

export default function CategorySection({
  title,
  secondaryTitle,
  posts,
  secondaryPosts = [],
  layout = "news",
}: CategorySectionProps) {
  const secondary = secondaryTitle ? secondaryPosts : [];
  const hasPrimary = posts.length > 0;
  const hasSecondary = secondaryTitle !== undefined && secondary.length > 0;
  if (!hasPrimary && !hasSecondary) return null;

  // Editorial (60%) beside Opinion (40%) on desktop; stacked grids on mobile.
  if (layout === "editorial") {
    const featured = posts[0];
    const excerpt = featured ? toPlainText(featured.excerpt.rendered) : "";
    return (
      <section className="py-2">
        <div className="lg:hidden space-y-8">
          {hasPrimary && (
            <>
              <SectionHeading title={title} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                {posts.slice(0, 4).map((post) => (
                  <CompactCard key={post.id} post={post} />
                ))}
              </div>
            </>
          )}

          {hasPrimary && hasSecondary && <hr className="border-line-soft my-8" />}

          {hasSecondary && (
            <>
              <SectionHeading title={secondaryTitle} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                {secondary.slice(0, 2).map((post) => (
                  <CompactCard key={post.id} post={post} />
                ))}
              </div>
            </>
          )}
        </div>

        <div className="hidden lg:grid lg:grid-cols-10 gap-12">
          {featured && (
            <div className={`min-w-0 ${hasSecondary ? "lg:col-span-6" : "lg:col-span-10"}`}>
              <SectionHeading title={title} className="mb-4" />
              <Link href={postHref(featured)} className="group block space-y-4">
                <PostImage
                  src={postImage(featured)?.source_url}
                  alt=""
                  sizes="(max-width: 1024px) 100vw, 60vw"
                  className="aspect-[16/9] rounded-card shadow-raised"
                  imgClassName="transition-transform duration-300 ease-out group-hover:scale-105"
                />
                <h3
                  className="text-4xl font-serif font-black leading-tight group-hover:text-brand transition-colors duration-150 ease-out [overflow-wrap:anywhere]"
                  dangerouslySetInnerHTML={{ __html: featured.title.rendered }}
                />
                {excerpt && <p className="text-ink-body text-lg font-normal line-clamp-3 leading-relaxed">{excerpt}</p>}
                <PostMeta author={postAuthorName(featured)} date={featured.date} />
              </Link>
            </div>
          )}

          {hasSecondary && (
            <div
              className={`min-w-0 flex flex-col ${
                hasPrimary ? "lg:col-span-4 lg:border-l lg:border-line-soft lg:pl-8" : "lg:col-span-10"
              }`}
            >
              <SectionHeading title={secondaryTitle} className="mb-6" />
              <div className="flex-1 flex flex-col justify-between space-y-2">
                {secondary.slice(0, 4).map((post) => (
                  <SideListCard key={post.id} post={post} variant="opinion" />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    );
  }

  // Features and Culture side by side.
  if (layout === "split") {
    return (
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 py-4 border-t border-line-soft mt-8 pt-8">
        {hasPrimary && (
          <div className={`min-w-0 ${hasSecondary ? "" : "lg:col-span-2"}`}>
            <SectionHeading title={title} className="mb-6" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              {posts.slice(0, 2).map((post) => (
                <CompactCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        )}
        {hasSecondary && (
          <div className={`min-w-0 ${hasPrimary ? "lg:border-l lg:border-line-soft lg:pl-8" : "lg:col-span-2"}`}>
            <SectionHeading title={secondaryTitle} className="mb-6" />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
              {secondary.slice(0, 2).map((post) => (
                <CompactCard key={post.id} post={post} />
              ))}
            </div>
          </div>
        )}
      </section>
    );
  }

  if (!hasPrimary) return null;

  return (
    <section className="py-4 border-t border-line-soft mt-8 pt-8">
      <SectionHeading title={title} className="mb-6" />
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
        {posts.slice(0, 4).map((post) => (
          <CompactCard key={post.id} post={post} />
        ))}
      </div>
    </section>
  );
}
