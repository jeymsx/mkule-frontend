"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { SectionTag, TextLink } from "@/components/ui/primitives";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  return (
    <main className="max-w-7xl mx-auto px-6 py-32 flex flex-col items-center text-center">
      <SectionTag as="span" className="mb-8">
        Error
      </SectionTag>
      <h1 className="text-5xl font-serif font-black tracking-tight mb-6">Something went wrong</h1>
      <p className="text-lg text-muted max-w-md leading-relaxed">
        This page couldn&apos;t be loaded right now. Please try again in a moment.
      </p>
      <div className="mt-12 flex flex-wrap items-center justify-center gap-8">
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            startTransition(() => {
              router.refresh();
              reset();
            })
          }
          className="bg-ink text-paper rounded-full px-8 py-3 font-sans font-black uppercase text-[10px] tracking-[0.2em] hover:bg-brand disabled:bg-subtle disabled:cursor-not-allowed transition-[background-color,transform] duration-200 ease-out active:scale-[0.97]"
        >
          {pending ? "Retrying..." : "Try again"}
        </button>
        <TextLink href="/">Return to Homepage</TextLink>
      </div>
      {error.digest && <p className="mt-10 text-[10px] font-mono text-subtle">Reference: {error.digest}</p>}
    </main>
  );
}
