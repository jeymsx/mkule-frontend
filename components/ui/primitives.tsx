import Link from "next/link";
import type { ButtonHTMLAttributes, ComponentProps, ReactNode } from "react";
import { formatLongDate, formatShortDate } from "@/lib/format";

/* =========================================================================
 * Layout
 * ====================================================================== */

const PAGE_WIDTH = {
  /** Home, sections, issues, contact, header and footer. */
  wide: "max-w-7xl",
  /** Single-column lists: search results, author pages. */
  list: "max-w-5xl",
  /** Long reading: articles, about, editorial board. */
  reading: "max-w-4xl",
} as const;

/** Page shell: one gutter (px-6) and one top/bottom rhythm (py-16) everywhere. */
export function PageContainer({
  width = "wide",
  as: Tag = "main",
  className = "",
  children,
}: {
  width?: keyof typeof PAGE_WIDTH;
  as?: "main" | "div" | "section";
  className?: string;
  children: ReactNode;
}) {
  return <Tag className={`${PAGE_WIDTH[width]} mx-auto px-6 py-16 ${className}`}>{children}</Tag>;
}

/* =========================================================================
 * Labels and headings
 * ====================================================================== */

/** Solid brand label used for section names ("News", "Print Edition", "Error 404"...). */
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
  const text = size === "md" ? "text-sm" : "text-xs tracking-widest";
  return (
    <div className={`inline-block shrink-0 bg-brand-fill px-3 py-1 rounded-sm shadow-raised ${className}`}>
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

/** Small-caps styling without a size, for elements that set their own size or weight. */
const SMALL_CAPS = "font-sans uppercase tracking-widest";

/** The one small-caps label style. */
export const kickerClass = `text-xs font-black ${SMALL_CAPS}`;

/**
 * Small uppercase heading or label. "muted" for section headings and field
 * labels ("More from this section", "Written by"), "brand" for category
 * kickers above headlines.
 */
export function Kicker({
  as: Tag = "p",
  tone = "muted",
  className = "",
  children,
  ...rest
}: {
  as?: "p" | "h2" | "h3" | "span" | "label";
  tone?: "muted" | "brand";
  className?: string;
  children: ReactNode;
  htmlFor?: string;
  id?: string;
}) {
  return (
    <Tag className={`${kickerClass} ${tone === "brand" ? "text-brand" : "text-muted"} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}

/** Small red uppercase label above a headline (category or kicker). */
export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <Kicker tone="brand" className={className}>
      {children}
    </Kicker>
  );
}

/* =========================================================================
 * Bylines
 * ====================================================================== */

/**
 * "/ Author  Feb 12, 2026" byline used by every card. `inline` keeps author
 * and date on one wrapping row; `stacked` puts the date underneath.
 */
export function PostMeta({
  author,
  authorHref,
  date,
  dateFormat = "short",
  layout = "inline",
  className = "",
}: {
  author?: string;
  /** Links the author name to their page. */
  authorHref?: string;
  /** Omit when the date is shown elsewhere on the card. */
  date?: string;
  dateFormat?: "short" | "long";
  layout?: "inline" | "stacked";
  className?: string;
}) {
  const name = `/ ${author || "Staff"}`;
  const authorClass = "text-ink-body italic min-w-0 break-words [overflow-wrap:anywhere]";
  return (
    <div
      className={`flex text-xs font-bold uppercase tracking-widest text-muted ${
        layout === "inline" ? "flex-wrap items-center gap-x-1.5" : "flex-col items-start gap-0.5"
      } ${className}`}
    >
      {authorHref ? (
        <Link href={authorHref} className={`${authorClass} hit-area hover:text-brand transition-colors duration-150`}>
          {name}
        </Link>
      ) : (
        <span className={authorClass}>{name}</span>
      )}
      {date && (
        <time dateTime={date} className="whitespace-nowrap">
          {dateFormat === "long" ? formatLongDate(date) : formatShortDate(date)}
        </time>
      )}
    </div>
  );
}

/* =========================================================================
 * Links
 * ====================================================================== */

/**
 * The one navigation link style (header, footer, top bar). "lg" is the
 * mobile menu. hit-area grows the tap target to 44px without moving layout.
 */
export function navLinkClass(size: "md" | "lg" = "md") {
  return `hit-area font-black ${SMALL_CAPS} ${size === "lg" ? "text-sm text-ink-soft" : "text-xs text-muted"} hover:text-brand transition-colors duration-150`;
}

/** "View All →" style link with a nudging arrow. */
export function ArrowLink({ href, children, className = "" }: { href: string; children: ReactNode; className?: string }) {
  return (
    <Link
      href={href}
      className={`group/arrow hit-area inline-flex items-center gap-1 whitespace-nowrap ${kickerClass} text-muted hover:text-brand transition-colors duration-150 ${className}`}
    >
      {children}
      <span aria-hidden="true" className="transition-transform duration-200 group-hover/arrow:translate-x-1">
        →
      </span>
    </Link>
  );
}

/** Underlined brand call to action ("Return to Homepage", "Open in Google Drive"). */
export const textLinkClass = `hit-area inline-block ${kickerClass} text-brand border-b border-brand pb-1 transition-transform duration-200 active:scale-[0.97]`;

export function TextLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className={textLinkClass}>
      {children}
    </Link>
  );
}

/* =========================================================================
 * Buttons
 * ====================================================================== */

type ButtonVariant = "primary" | "secondary";
type ButtonSize = "md" | "lg";

const BUTTON_VARIANT: Record<ButtonVariant, string> = {
  primary: "bg-ink text-paper hover:bg-brand disabled:bg-subtle",
  secondary: "border border-line text-ink-soft hover:border-brand hover:text-brand disabled:text-muted",
};

const BUTTON_SIZE: Record<ButtonSize, string> = {
  md: "min-h-11 px-8",
  lg: "min-h-12 px-12",
};

/** Class string for the site's pill button, for elements that can't use <Button>. */
export function buttonClass(variant: ButtonVariant = "primary", size: ButtonSize = "md", className = "") {
  return `inline-flex items-center justify-center gap-2 rounded-full ${kickerClass} transition-[background-color,color,border-color,transform] duration-200 active:scale-[0.97] disabled:cursor-not-allowed disabled:active:scale-100 ${BUTTON_VARIANT[variant]} ${BUTTON_SIZE[size]} ${className}`;
}

export function Button({
  variant = "primary",
  size = "md",
  className = "",
  type = "button",
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return <button type={type} className={buttonClass(variant, size, className)} {...rest} />;
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className = "",
  ...rest
}: ComponentProps<typeof Link> & { variant?: ButtonVariant; size?: ButtonSize }) {
  return <Link className={buttonClass(variant, size, className)} {...rest} />;
}

/**
 * Round 44px icon button. "outline" sits on the page (share, social);
 * "ghost" sits in toolbars (search, dialog controls). Always give it an
 * aria-label.
 */
export function iconButtonClass(tone: "outline" | "ghost" = "ghost", className = "") {
  const look =
    tone === "outline"
      ? "border border-line text-muted hover:text-brand hover:border-brand"
      : "text-muted hover:text-brand hover:bg-wash";
  return `inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-[color,background-color,border-color,transform] duration-200 active:scale-[0.97] ${look} ${className}`;
}

/* =========================================================================
 * Form fields
 * ====================================================================== */

/**
 * Text input styles. "line" is an underline field (contact form, desktop
 * search); "filled" is a soft box (mobile search). Both rely on the global
 * focus ring plus a brand border, so focus looks the same everywhere.
 * "compact" is the small uppercase search style; "large" is form copy.
 */
export function fieldClass(variant: "line" | "filled" = "line", size: "compact" | "large" = "large", className = "") {
  const look =
    variant === "line"
      ? "border-b border-line bg-transparent focus:border-brand"
      : "rounded-sm border border-transparent bg-wash px-4 focus:border-brand";
  const text = size === "compact" ? `min-h-11 text-xs font-bold ${SMALL_CAPS}` : "py-4 text-xl font-sans";
  return `w-full text-ink-soft placeholder:text-muted transition-colors duration-150 ${look} ${text} ${className}`;
}

/* =========================================================================
 * Empty and error states
 * ====================================================================== */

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
      className={`py-20 px-6 text-center border border-dashed border-line rounded-card space-y-4 ${className}`}
    >
      <p className="font-serif italic text-xl text-muted [overflow-wrap:anywhere]">{title}</p>
      {children && <div className="text-sm text-muted max-w-md mx-auto leading-relaxed">{children}</div>}
      {action}
    </div>
  );
}

/** Shown when the content could not be loaded. */
export function LoadError({ what = "stories", className }: { what?: string; className?: string }) {
  return (
    <EmptyState tone="error" title={`We couldn't load these ${what}.`} className={className}>
      The newsroom server isn&apos;t responding right now. Please try again in a few minutes.
    </EmptyState>
  );
}
