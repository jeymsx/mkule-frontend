import type { Metadata } from "next";
import Link from "next/link";
import { SECTIONS, sectionHref } from "@/lib/format";
import { ButtonLink, PageContainer, SectionTag, kickerClass } from "@/components/ui/primitives";
import { ArrowLeftIcon } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "Page Not Found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <PageContainer className="flex flex-col items-center text-center">
      <div className="mb-8">
        <SectionTag as="span" size="md" className="mb-4">
          Error 404
        </SectionTag>
        <div aria-hidden="true" className="h-[2px] w-12 bg-line mx-auto" />
      </div>

      <h1 className="text-5xl md:text-6xl font-serif font-black tracking-tight mb-6">Page Not Found</h1>

      <p className="text-lg font-sans font-normal text-muted max-w-md mx-auto leading-relaxed mb-12">
        The article or page you are looking for might have been moved, deleted, or does not exist.
      </p>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 w-full max-w-2xl border-t border-line-soft pt-12">
        {SECTIONS.map((name) => (
          <Link
            key={name}
            href={sectionHref(name)}
            className="group p-4 border border-line-soft rounded-card hover:border-brand hover:bg-wash transition-colors duration-150"
          >
            <p className={`${kickerClass} text-muted group-hover:text-brand transition-colors duration-150`}>
              Go to
            </p>
            <p className="font-serif font-bold text-lg text-ink-soft">{name}</p>
          </Link>
        ))}
      </div>

      <div className="mt-16">
        <ButtonLink href="/">
          <ArrowLeftIcon size="sm" />
          Return to Homepage
        </ButtonLink>
      </div>
    </PageContainer>
  );
}
