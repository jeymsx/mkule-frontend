import Link from "next/link";
import { getIssues, getLatestPosts, getPostsByCategory } from "@/lib/api";
import IssueCard from "@/components/IssueCard";
import CategorySection from "@/components/CategorySection";
import PostImage from "@/components/ui/PostImage";
import { SideListCard } from "@/components/ui/HomeCards";
import { ArrowLink, EmptyState, Eyebrow, LoadError, PostMeta, Rule, SectionTag } from "@/components/ui/primitives";
import { postAuthorName, postCategory, postHref, postImage, SECTIONS, toPlainText } from "@/lib/format";
import type { WPPost } from "@/lib/types";

function FeatureCard({ post }: { post: WPPost }) {
  const excerpt = toPlainText(post.excerpt.rendered);
  return (
    <article className="group min-w-0 space-y-3">
      <Link href={postHref(post)} tabIndex={-1} aria-hidden="true" className="block">
        <PostImage
          src={postImage(post)?.source_url}
          alt=""
          sizes="(max-width: 768px) 100vw, 33vw"
          className="aspect-[4/3] rounded-lg"
          imgClassName="transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </Link>
      <div className="space-y-2">
        <Eyebrow className="mb-1">{toPlainText(postCategory(post))}</Eyebrow>
        <Link href={postHref(post)} className="block">
          <h2
            className="font-serif font-bold text-base leading-snug group-hover:text-brand transition-colors duration-300 ease-out line-clamp-2 [overflow-wrap:anywhere]"
            dangerouslySetInnerHTML={{ __html: post.title.rendered }}
          />
        </Link>
        {excerpt && (
          <p className="text-sm text-ink-soft line-clamp-2 font-normal leading-relaxed mt-3 [overflow-wrap:anywhere]">
            {excerpt}
          </p>
        )}
        <PostMeta author={postAuthorName(post)} date={post.date} />
      </div>
    </article>
  );
}

export default async function Home() {
  const [latest, issues, ...sectionResults] = await Promise.all([
    getLatestPosts(10),
    getIssues(4),
    ...SECTIONS.map((section) => getPostsByCategory(section.toLowerCase())),
  ]);

  const posts = latest.items;
  const featured = posts[0];
  const subFeatures = posts.slice(7, 10);
  const sidebar = posts.slice(1, 10);
  const featuredExcerpt = featured ? toPlainText(featured.excerpt.rendered) : "";

  const [news, features, culture, opinion, editorial, grafx] = SECTIONS.map((title, i) => ({
    title,
    posts: sectionResults[i].items,
  }));
  const sectionsFailed = sectionResults.every((result) => !result.ok);

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 bg-paper text-ink-soft">
      <section className="grid lg:grid-cols-12 gap-12 mb-16 border-b border-line pb-10">
        <div className="lg:col-span-8 min-w-0">
          {!featured ? (
            <>
              <h1 className="sr-only">The Manila Collegian</h1>
              {latest.ok ? <EmptyState title="No stories published yet." /> : <LoadError what="stories" />}
            </>
          ) : (
            <article className="group mb-12">
              <Link href={postHref(featured)} tabIndex={-1} aria-hidden="true" className="block relative mb-6">
                <PostImage
                  src={postImage(featured)?.source_url}
                  alt=""
                  priority
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 66vw, 800px"
                  className="aspect-[3/4] sm:aspect-[16/9] rounded-2xl shadow-sm"
                  imgClassName="transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div className="absolute top-6 left-6 z-10">
                  <span className="shrink-0 whitespace-nowrap bg-brand text-on-brand text-[10px] font-sans font-black uppercase tracking-widest px-4 py-1.5 rounded-md shadow-lg">
                    Latest Story
                  </span>
                </div>
              </Link>

              <div className="space-y-3">
                <Eyebrow className="mb-1">{toPlainText(postCategory(featured))}</Eyebrow>

                <Link href={postHref(featured)} className="block">
                  <h1
                    className="text-4xl md:text-5xl font-serif font-black leading-[1.1] tracking-tight group-hover:text-brand transition-colors duration-300 ease-out [overflow-wrap:anywhere]"
                    dangerouslySetInnerHTML={{ __html: featured.title.rendered }}
                  />
                </Link>

                {featuredExcerpt && (
                  <p className="text-ink text-lg md:text-xl font-normal line-clamp-4 max-w-2xl leading-relaxed mt-4 [overflow-wrap:anywhere]">
                    {featuredExcerpt}
                  </p>
                )}

                <PostMeta author={postAuthorName(featured)} date={featured.date} />
              </div>
            </article>
          )}

          {subFeatures.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12 border-t border-line-soft">
              {subFeatures.map((post) => (
                <FeatureCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>

        <aside className="lg:col-span-4 min-w-0 lg:border-l lg:border-line lg:pl-8 hidden lg:block">
          {sidebar.length > 0 && (
            <>
              <div className="flex items-center gap-2 mb-6">
                <h2 className="text-[13px] font-black uppercase tracking-[0.2em] text-brand">Latest</h2>
                <Rule className="bg-line-soft" />
              </div>
              <div className="space-y-6">
                {sidebar.map((post) => (
                  <SideListCard key={post.id} post={post} variant="latest" />
                ))}
              </div>
            </>
          )}
        </aside>
      </section>

      {sectionsFailed ? (
        latest.ok && <LoadError what="sections" />
      ) : (
        <div className="space-y-10">
          <CategorySection title={news.title} posts={news.posts} layout="news" />
          <CategorySection
            title={features.title}
            secondaryTitle={culture.title}
            posts={features.posts}
            secondaryPosts={culture.posts}
            layout="split"
          />
          <CategorySection
            title={editorial.title}
            secondaryTitle={opinion.title}
            posts={editorial.posts}
            secondaryPosts={opinion.posts}
            layout="editorial"
          />
          <CategorySection title={grafx.title} posts={grafx.posts} layout="news" />
        </div>
      )}

      {/* Secondary block: hidden entirely when the issues can't be loaded. */}
      {issues.ok && issues.items.length > 0 && (
        <section className="border-t border-line pt-16 pb-12 mt-12">
          <div className="flex items-center justify-between mb-12">
            <div className="flex items-center gap-4 flex-1 min-w-0">
              <SectionTag>Print Edition</SectionTag>
              <Rule className="bg-line-soft hidden md:block" />
            </div>
            <ArrowLink href="/issues" className="ml-4">
              Full Archive
            </ArrowLink>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
            {issues.items.map((issue) => (
              <IssueCard
                key={issue.id}
                title={issue.title.rendered}
                cover={postImage(issue)?.source_url}
                pdfLink={issue.acf?.pdf_link}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
