import Link from "next/link";
import type { Metadata } from "next";
import { getIssues, getLatestPosts, getPostsByCategory } from "@/lib/api";
import IssueCard from "@/components/IssueCard";
import PostImage from "@/components/ui/PostImage";
import { SectionHeading, SectionLead, SectionMore, SideListCard } from "@/components/ui/HomeCards";
import { EmptyState, Eyebrow, Kicker, LoadError, PageContainer, PostMeta, Rule, SectionTag } from "@/components/ui/primitives";
import { postAuthorName, postCategory, postHref, postImage, SECTIONS, sectionHref, toExcerpt, toPlainText } from "@/lib/format";
import { jsonLdScript, organizationJsonLd, pageMetadata, SITE_DESCRIPTION, websiteJsonLd } from "@/lib/seo";
import type { WPPost } from "@/lib/types";

export const metadata: Metadata = pageMetadata({ description: SITE_DESCRIPTION, path: "/" });

/** Stories in the "Latest" list beside the lead story. */
const LATEST_COUNT = 4;
/** Extra headlines under each section's lead story. */
const SECTION_MORE_COUNT = 2;

export default async function Home() {
  const [latest, issues, ...sectionResults] = await Promise.all([
    getLatestPosts(10),
    getIssues(5),
    ...SECTIONS.map((section) => getPostsByCategory(section.toLowerCase(), { perPage: 8 })),
  ]);

  const posts = latest.items;
  const featured = posts[0];
  const latestList = posts.slice(1, 1 + LATEST_COUNT);
  const featuredExcerpt = featured ? toExcerpt(featured.excerpt.rendered) : "";
  const [latestIssue, ...olderIssues] = issues.ok ? issues.items : [];

  // Every story appears once on the page: sections skip anything already
  // shown above, and a section with nothing new is left out.
  const seen = new Set(posts.slice(0, 1 + LATEST_COUNT).map((p) => p.id));
  const sections = SECTIONS.map((title, i) => {
    const fresh = sectionResults[i].items.filter((p) => !seen.has(p.id));
    const shown = fresh.slice(0, 1 + SECTION_MORE_COUNT);
    shown.forEach((p) => seen.add(p.id));
    return { title, lead: shown[0] as WPPost | undefined, more: shown.slice(1) };
  }).filter((s) => s.lead);
  const sectionsFailed = sectionResults.every((result) => !result.ok);

  return (
    <PageContainer width="wide" className="bg-paper text-ink-soft">
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(organizationJsonLd)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdScript(websiteJsonLd)} />

      <section className="grid lg:grid-cols-12 gap-12 mb-16">
        <div className="lg:col-span-8 min-w-0">
          {!featured ? (
            <>
              <h1 className="sr-only">The Manila Collegian</h1>
              {latest.ok ? <EmptyState title="No stories published yet." /> : <LoadError what="stories" />}
            </>
          ) : (
            <article className="group">
              <Link href={postHref(featured)} tabIndex={-1} aria-hidden="true" className="block relative mb-6">
                <PostImage
                  src={postImage(featured)?.source_url}
                  alt=""
                  priority
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 66vw, 800px"
                  className="aspect-[3/4] sm:aspect-[16/9] rounded-card shadow-raised"
                  imgClassName="transition-transform duration-300 ease-out group-hover:scale-105"
                />
                <div className="absolute top-6 left-6 z-10">
                  <SectionTag as="span" className="whitespace-nowrap">
                    Latest Story
                  </SectionTag>
                </div>
              </Link>

              <div className="space-y-3">
                <Eyebrow className="mb-1">{toPlainText(postCategory(featured))}</Eyebrow>

                <Link href={postHref(featured)} className="block">
                  <h1
                    className="text-4xl md:text-5xl font-serif font-black leading-[1.1] tracking-tight group-hover:text-brand transition-colors duration-150 ease-out [overflow-wrap:anywhere]"
                    dangerouslySetInnerHTML={{ __html: featured.title.rendered }}
                  />
                </Link>

                {featured.acf?.dek ? (
                  <p className="font-serif italic text-xl md:text-2xl leading-snug text-ink-body max-w-2xl mt-4 [overflow-wrap:anywhere]">
                    {toPlainText(featured.acf.dek)}
                  </p>
                ) : (
                  featuredExcerpt && (
                    <p className="text-ink text-lg md:text-xl font-normal line-clamp-4 max-w-2xl leading-relaxed mt-4 [overflow-wrap:anywhere]">
                      {featuredExcerpt}
                    </p>
                  )
                )}

                <PostMeta author={postAuthorName(featured)} date={featured.date} />
              </div>
            </article>
          )}
        </div>

        {/* Phones: latest stories first, then the print issue. Desktop: the issue cover sits beside the lead. */}
        <aside className="lg:col-span-4 min-w-0 flex flex-col gap-10 lg:border-l lg:border-line lg:pl-8">
          {latestIssue && (
            <section aria-labelledby="latest-issue-heading" className="order-2 lg:order-1">
              <div className="flex items-center gap-2 mb-6">
                <Kicker as="h2" id="latest-issue-heading" tone="brand">
                  Latest Issue
                </Kicker>
                <Rule className="bg-line-soft" />
              </div>
              <div className="max-w-44">
                <IssueCard
                  title={latestIssue.title.rendered}
                  cover={postImage(latestIssue)?.source_url}
                  pdfLink={latestIssue.acf?.pdf_link}
                />
              </div>
            </section>
          )}

          {latestList.length > 0 && (
            <section aria-labelledby="latest-heading" className="order-1 lg:order-2">
              <div className="flex items-center gap-2 mb-6">
                <Kicker as="h2" id="latest-heading" tone="brand">
                  Latest
                </Kicker>
                <Rule className="bg-line-soft" />
              </div>
              <div className="space-y-6">
                {latestList.map((post) => (
                  <SideListCard key={post.id} post={post} />
                ))}
              </div>
            </section>
          )}
        </aside>
      </section>

      {sectionsFailed ? (
        latest.ok && <LoadError what="sections" />
      ) : (
        sections.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-16">
            {sections.map((s) => (
              <section key={s.title} aria-labelledby={`section-${s.title.toLowerCase()}`} className="min-w-0">
                <SectionHeading
                  id={`section-${s.title.toLowerCase()}`}
                  title={s.title}
                  href={sectionHref(s.title)}
                  className="mb-6"
                />
                <SectionLead post={s.lead!} />
                <SectionMore posts={s.more} />
              </section>
            ))}
          </div>
        )
      )}

      {/* Older print issues; hidden entirely when the issues can't be loaded. */}
      {olderIssues.length > 0 && (
        <section aria-labelledby="print-heading" className="mt-20">
          <SectionHeading id="print-heading" title="Print Edition" href="/issues" linkLabel="Full Archive" className="mb-10" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
            {olderIssues.map((issue) => (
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
    </PageContainer>
  );
}
