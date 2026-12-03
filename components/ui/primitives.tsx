import Link from "next/link";
import type { ReactNode } from "react";
import { formatShortDate } from "@/lib/format";

/** Solid brand label used for section names ("News", "Print Edition", ...). */
export function SectionTag({
  children,
  as: Tag = "h2",
  size = "sm",
  className = "",
}: {
  children: ReactNode;
  as?: "h1" | "h2" | "h3" | "span";
  size?: "sm" | "md";
  className?: string;
}) {
  const text = size === "md" ? "text-sm" : "text-[10px] tracking-widest";
  return (
    <div className={`inline-block shrink-0 bg-brand px-3 py-1 rounded-sm shadow-sm ${className}`}>
      <Tag className={`font-sans font-black uppercase text-on-brand leading-none ${text}`}>{children}</Tag>
    </div>
  );
}

/** Section tag followed by a hairline rule, used as the header of list pages. */
export function PageHeader({ title, className = "mb-12" }: { title: ReactNode; className?: string }) {
  return (
    <header className={className}>
      <div className="flex items-center gap-4">
        <SectionTag as="h1" size="md">
          {title}
        </SectionTag>
        <Rule />
      </div>
    </header>
  );
}

/** Decorative 1px rule that fills the remaining row space. */
export function Rule({ className = "bg-line" }: { className?: string }) {
  return <div aria-hidden="true" className={`h-px flex-1 ${className}`} />;
}

/** Small red uppercase label above a headline (category or kicker). */
export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <p className={`text-[10px] font-sans font-black uppercase tracking-widest text-brand ${className}`}>{children}</p>
  );
}

/** "/ Author  Feb 12, 2026" byline under cards. */
export function PostMeta({ author, date, className = "" }: { author?: string; date: string; className?: string }) {
  return (
    <div className={`flex flex-wrap items-center gap-x-1.5 text-[10px] font-bold uppercase tracking-tighter text-subtle ${className}`}>
      <span className="text-ink-2 italic min-w-0 break-words">/ {author || "Staff"}</span>
      <time dateTime={date} className="whitespace-nowrap">
        {formatShortDate(date)}
      </time>
    </div>
  );
}

/** "View All →" style link with a nudging arrow. */
export function ArrowLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={`group/arrow inline-flex items-center gap-1 whitespace-nowrap text-[10px] font-bold uppercase tracking-widest text-subtle hover:text-brand transition-colors ${className}`}
    >
      {children}
      <span aria-hidden="true" className="transition-transform duration-200 group-hover/arrow:translate-x-1">
        →
      </span>
    </Link>
  );
}

/** Calm placeholder for empty lists and failed loads. */
export function EmptyState({
  title,
  children,
  action,
  tone = "empty",
  className = "",
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  tone?: "empty" | "error";
  className?: string;
}) {
  return (
    <div
      role={tone === "error" ? "alert" : undefined}
      className={`py-20 px-6 text-center border border-dashed border-line rounded-lg space-y-4 ${className}`}
    >
      <p className="font-serif italic text-xl text-subtle [overflow-wrap:anywhere]">{title}</p>
      {children && <div className="text-sm text-muted max-w-md mx-auto leading-relaxed">{children}</div>}
      {action}
    </div>
  );
}

/** Shown when the WordPress backend could not be reached. */
export function LoadError({ what = "stories", className }: { what?: string; className?: string }) {
  return (
    <EmptyState tone="error" title={`We couldn't load these ${what}.`} className={className}>
      The newsroom server isn&apos;t responding right now. Please try again in a few minutes.
    </EmptyState>
  );
}

/** Text link styled like the site's underlined calls to action. */
export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-block text-brand font-sans font-black uppercase tracking-widest text-xs border-b border-brand pb-1"
    >
      {children}
    </Link>
  );
}
