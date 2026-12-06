import type { ReactNode } from "react";
import Logo from "@/components/ui/Logo";
import Link from "next/link";
import { SECTIONS, sectionHref } from "@/lib/format";
import { iconButtonClass, Kicker } from "@/components/ui/primitives";
import { FacebookIcon, InstagramIcon, TikTokIcon, XIcon } from "@/components/ui/icons";

/** The footer is the site map: every page a reader (or a crawler) might look for. */
const FOOTER_COLUMNS = [
  { id: "sections", title: "Sections", links: SECTIONS.map((name) => ({ name, href: sectionHref(name) })) },
  {
    id: "collegian",
    title: "The Collegian",
    links: [
      { name: "About Us", href: "/about" },
      { name: "Editorial Board", href: "/editorial-board" },
      { name: "Contact Us", href: "/contact" },
    ],
  },
  {
    id: "more",
    title: "Read More",
    links: [
      { name: "Print Issues", href: "/issues" },
      { name: "Search", href: "/search" },
      { name: "RSS Feed", href: "/rss.xml" },
    ],
  },
];

/** 44px rows on phones for comfortable tapping; tighter on desktop. */
const footerLinkClass =
  "inline-flex items-center min-h-11 md:min-h-9 text-sm text-ink-body hover:text-brand transition-colors duration-150";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-line bg-wash text-ink-soft">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid lg:grid-cols-12 gap-12 items-start">
          <div className="space-y-4 md:space-y-6 flex flex-col items-start lg:col-span-4">
            <Link href="/" className="block">
              <div className="relative w-[190px] md:w-[240px] aspect-[2.5/1]">
                <Logo sizes="(max-width: 768px) 190px, 240px" />
              </div>
            </Link>

            <div className="space-y-2">
              <p className="text-xs md:text-sm font-sans tracking-tight text-muted">
                Official Student Publication of the University of the Philippines Manila
              </p>
              <p className="text-xs font-sans font-bold uppercase tracking-widest text-brand">
                Magna est veritas et prevaelebit
              </p>
            </div>

            <div className="text-sm text-ink-body leading-relaxed space-y-2">
              <p>4th Floor Student Center,<br />UP Manila, Ermita, Philippines</p>
              <p>
                <a href="mailto:mkule.upm@up.edu.ph" className="hit-area hover:text-brand transition-colors duration-150 font-bold">
                  mkule.upm@up.edu.ph
                </a>
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-10 text-left lg:col-span-8">
            {FOOTER_COLUMNS.map((col) => (
              <nav key={col.title} aria-labelledby={`footer-${col.id}`} className="min-w-0">
                <Kicker as="h2" id={`footer-${col.id}`} className="mb-3">
                  {col.title}
                </Kicker>
                <ul>
                  {col.links.map((link) => (
                    <li key={link.href}>
                      {/* The feed is a file, not a page: a plain link skips client-side routing. */}
                      {link.href.endsWith(".xml") ? (
                        <a href={link.href} className={footerLinkClass}>
                          {link.name}
                        </a>
                      ) : (
                        <Link href={link.href} className={footerLinkClass}>
                          {link.name}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-line flex flex-col-reverse items-center gap-6 sm:flex-row sm:justify-between">
          <p className="text-xs font-sans font-bold uppercase tracking-widest text-muted text-center">
            © {currentYear} Mkule. All Rights Reserved.
          </p>
          <div className="flex items-center gap-4">
            <SocialLink label="Facebook" icon={<FacebookIcon size="sm" />} href="https://facebook.com/themanilacollegian" />
            <SocialLink label="Instagram" icon={<InstagramIcon size="sm" />} href="https://instagram.com/themanilacollegian" />
            <SocialLink label="X (Twitter)" icon={<XIcon size="sm" />} href="https://twitter.com/mkule" />
            <SocialLink label="TikTok" icon={<TikTokIcon size="sm" />} href="https://tiktok.com/@themanilacollegian" />
          </div>
        </div>
      </div>
    </footer>
  );
}

function SocialLink({ href, label, icon }: { href: string; label: string; icon: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={`${label} (opens in new tab)`} className={iconButtonClass("outline")}>
      {icon}
    </a>
  );
}
