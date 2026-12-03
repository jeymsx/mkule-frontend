import type { Metadata } from "next";
import ContactForm from "@/components/ui/ContactForm";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with the editors of The Manila Collegian, the official student publication of UP Manila.",
};

export default function ContactPage() {
  return (
    <main className="max-w-7xl mx-auto px-6 py-24">
      <div className="grid md:grid-cols-12 gap-20">
        <div className="md:col-span-8 min-w-0">
          <h1 className="text-5xl font-serif font-black mb-12 tracking-tight">Contact Us</h1>
          <ContactForm />
        </div>

        <aside className="md:col-span-4 min-w-0 space-y-12 pt-4">
          <div className="space-y-6">
            <h2 className="text-[10px] font-sans font-black uppercase tracking-widest text-brand">Visit Our Office</h2>
            <p className="font-serif text-lg leading-relaxed text-ink-3">
              4th Floor Student Center,<br />University of the Philippines Manila,<br />Ermita, Philippines
            </p>
          </div>
          <div className="space-y-6 pt-8 border-t border-line-soft">
            <h2 className="text-[10px] font-sans font-black uppercase tracking-widest text-brand">Online Inquiries</h2>
            <a href="mailto:mkule.upm@up.edu.ph" className="font-serif text-2xl font-bold hover:text-brand transition-colors break-words">
              mkule.upm@up.edu.ph
            </a>
          </div>
        </aside>
      </div>
    </main>
  );
}
