import type { Metadata } from "next";
import IssueCard from "@/components/IssueCard";
import { EmptyState, LoadError, PageContainer, PageHeader } from "@/components/ui/primitives";
import { getIssues } from "@/lib/api";
import { postImage } from "@/lib/format";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Print Issues",
  description: "Browse every print issue of The Manila Collegian.",
  path: "/issues",
});

export default async function IssuesPage() {
  const issues = await getIssues();

  return (
    <PageContainer width="wide">
      <PageHeader title="Print Issues" />

      {!issues.ok ? (
        <LoadError what="issues" />
      ) : issues.items.length === 0 ? (
        <EmptyState title="The archive is currently empty." />
      ) : (
        <ul role="list" className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-16">
          {issues.items.map((issue) => (
            <li key={issue.id} className="relative group/shelf min-w-0">
              <IssueCard title={issue.title.rendered} cover={postImage(issue)?.source_url} pdfLink={issue.acf?.pdf_link} />
              <div
                aria-hidden="true"
                className="absolute -bottom-6 inset-x-0 h-4 bg-scrim/[0.02] blur-xl rounded-full scale-x-90 translate-y-1 group-hover/shelf:bg-scrim/[0.05] transition-colors duration-300 ease-out pointer-events-none"
              />
            </li>
          ))}
        </ul>
      )}
    </PageContainer>
  );
}
