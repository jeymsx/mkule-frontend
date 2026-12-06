"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, PageContainer, SectionTag, TextLink } from "@/components/ui/primitives";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <PageContainer className="flex flex-col items-center text-center">
      <SectionTag as="span" className="mb-8">
        Error
      </SectionTag>
      <h1 className="text-5xl font-serif font-black tracking-tight mb-6">Something went wrong</h1>
      <p className="text-lg text-muted max-w-md leading-relaxed">
        This page couldn&apos;t be loaded right now. Please try again in a moment.
      </p>
      <div className="mt-12 flex flex-wrap items-center justify-center gap-8">
        <Button
          disabled={pending}
          onClick={() =>
            startTransition(() => {
              router.refresh();
              reset();
            })
          }
        >
          {pending ? "Retrying..." : "Try again"}
        </Button>
        <TextLink href="/">Return to Homepage</TextLink>
      </div>
      {error.digest && <p className="mt-10 text-xs font-mono text-muted">Reference: {error.digest}</p>}
    </PageContainer>
  );
}
