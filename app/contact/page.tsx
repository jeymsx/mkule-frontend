import type { Metadata } from "next";
import ContactForm from "@/components/ui/ContactForm";
import { Kicker, PageContainer } from "@/components/ui/primitives";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact Us",
  description: "Get in touch with the editors of The Manila Collegian, the official student publication of UP Manila.",
  path: "/contact",
});

export default function ContactPage() {
  return (
    <PageContainer width="wide">
      <div className="grid md:grid-cols-12 gap-20">
        <div className="md:col-span-8 min-w-0">
          <h1 className="text-5xl font-serif font-black mb-12 tracking-tight">Contact Us</h1>
          <ContactForm />
        </div>

        <aside className="md:col-span-4 min-w-0 space-y-12 pt-4">
          <div className="space-y-6">
            <Kicker as="h2" tone="brand">
              Visit Our Office
            </Kicker>
            <p className="font-serif text-lg leading-relaxed text-muted">
              4th Floor Student Center,<br />University of the Philippines Manila,<br />Ermita, Philippines
            </p>
          </div>
          <div className="space-y-6 pt-8 border-t border-line-soft">
            <Kicker as="h2" tone="brand">
              Online Inquiries
            </Kicker>
            <a href="mailto:mkule.upm@up.edu.ph" className="hit-area font-serif text-2xl font-bold hover:text-brand transition-colors duration-150 break-words">
              mkule.upm@up.edu.ph
            </a>
          </div>
        </aside>
      </div>
    </PageContainer>
  );
}
