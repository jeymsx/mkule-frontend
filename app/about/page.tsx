import type { Metadata } from "next";
import { PageContainer } from "@/components/ui/primitives";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About Us",
  description: "The Manila Collegian is the official student publication of the University of the Philippines Manila.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <PageContainer width="reading">
      <h1 className="text-4xl font-serif font-black mb-8">About The Manila Collegian</h1>

      <div className="space-y-6 text-lg leading-relaxed">
        <p>
          The Manila Collegian is the official student publication of the University of the Philippines Manila.
        </p>
        <p>
          Founded on the principles of academic freedom and critical inquiry, the publication serves as a platform for
          student voices, investigative reporting, and cultural discourse.
        </p>
      </div>
    </PageContainer>
  );
}
