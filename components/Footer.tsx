import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { SECTIONS, sectionHref } from "@/lib/format";
import { iconButtonClass, navLinkClass } from "@/components/ui/primitives";
import { FacebookIcon, InstagramIcon, TikTokIcon, XIcon } from "@/components/ui/icons";

const SECTION_LINKS = [...SECTIONS.map((name) => ({ name, href: sectionHref(name) })), { name: "Issues", href: "/issues" }];

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mt-24 border-t border-line bg-wash text-ink-soft">
      <div className="max-w-7xl mx-auto px-6 py-16">
        <div className="grid md:grid-cols-2 gap-12 items-start text-center md:text-left">
          <div className="space-y-4 md:space-y-6 flex flex-col items-center md:items-start">
            <Link href="/" className="block">
              <div className="relative w-[190px] md:w-[240px] aspect-[2.5/1]">
                <Image
                  src="/logo-header.png"
                  alt="The Manila Collegian home"
                  fill
                  sizes="(max-width: 768px) 190px, 240px"
                  className="object-contain"
                />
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

          <div className="md:text-right flex flex-col items-center md:items-end w-full">
            <nav aria-label="Sections" className="flex flex-col items-center md:items-end gap-y-6 mb-8 w-full md:w-auto">
              <div className="flex flex-wrap justify-center md:justify-end w-full md:w-auto gap-x-6 sm:gap-x-8 gap-y-3">
                {SECTION_LINKS.slice(0, 4).map((item) => (
                  <Link key={item.name} href={item.href} className={navLinkClass()}>
                    {item.name}
                  </Link>
                ))}
              </div>
              <div className="flex flex-wrap justify-center md:justify-end w-full md:w-auto gap-x-10 sm:gap-x-12 gap-y-3">
                {SECTION_LINKS.slice(4).map((item) => (
                  <Link key={item.name} href={item.href} className={navLinkClass()}>
                    {item.name}
                  </Link>
                ))}
              </div>
            </nav>

            <nav
              aria-label="About the Collegian"
              className="flex flex-wrap justify-center md:justify-end gap-x-6 gap-y-3 mb-8 border-t border-line pt-4 w-full md:w-auto"
            >
              <Link href="/about" className={navLinkClass()}>About Us</Link>
              <Link href="/editorial-board" className={navLinkClass()}>Editorial Board</Link>
              <Link href="/contact" className={navLinkClass()}>Contact Us</Link>
            </nav>

            <div className="flex items-center justify-center md:justify-end gap-4 mb-6">
              <SocialLink label="Facebook" icon={<FacebookIcon size="sm" />} href="https://facebook.com/themanilacollegian" />
              <SocialLink label="Instagram" icon={<InstagramIcon size="sm" />} href="https://instagram.com/themanilacollegian" />
              <SocialLink label="X (Twitter)" icon={<XIcon size="sm" />} href="https://twitter.com/mkule" />
              <SocialLink label="TikTok" icon={<TikTokIcon size="sm" />} href="https://tiktok.com/@themanilacollegian" />
            </div>

            <p className="text-xs font-sans font-bold uppercase tracking-widest text-muted">
              © {currentYear} Mkule. All Rights Reserved.
            </p>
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
