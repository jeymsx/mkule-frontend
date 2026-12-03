"use client";

import { useEffect, useRef, useState, useSyncExternalStore, useTransition, type FormEvent, type KeyboardEvent, type RefObject } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { SECTIONS, sectionHref } from "@/lib/format";

const NAV = [...SECTIONS.map((name) => ({ name, href: sectionHref(name) })), { name: "Issues", href: "/issues" }];

const noopSubscribe = () => () => {};
const getToday = () =>
  new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Manila",
  });

const issueLinkClass = "shrink-0 whitespace-nowrap font-bold hover:text-brand transition-colors";

export default function Header({ latestIssueUrl }: { latestIssueUrl?: string }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const pathname = usePathname();

  // Rendered on the client only: a server-rendered date would go stale in the ISR cache.
  const currentDate = useSyncExternalStore(noopSubscribe, getToday, () => "");

  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const desktopToggleRef = useRef<HTMLButtonElement>(null);
  const mobileToggleRef = useRef<HTMLButtonElement>(null);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  // Close menus when the route changes (logo click, back/forward, ...).
  const [prevPath, setPrevPath] = useState(pathname);
  if (pathname !== prevPath) {
    setPrevPath(pathname);
    setMobileOpen(false);
    setSearchOpen(false);
  }

  useEffect(() => {
    // Hysteresis: collapse past 60px, expand again only near the top, so the header doesn't flicker.
    const handleScroll = () => {
      const offset = window.scrollY;
      if (offset > 60) setScrolled(true);
      else if (offset < 10) setScrolled(false);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    const id = requestAnimationFrame(handleScroll);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMobileOpen(false);
      hamburgerRef.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  function handleSearch(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    startTransition(() => {
      router.push(`/search?q=${encodeURIComponent(q)}`);
    });
    setSearchOpen(false);
  }

  // Element to focus once the open/close state has rendered.
  const pendingFocus = useRef<RefObject<HTMLElement | null> | null>(null);
  useEffect(() => {
    pendingFocus.current?.current?.focus();
    pendingFocus.current = null;
  }, [searchOpen]);

  function openSearch(input: RefObject<HTMLInputElement | null>) {
    pendingFocus.current = input;
    setSearchOpen(true);
    setMobileOpen(false);
  }

  function closeSearch(toggle: RefObject<HTMLButtonElement | null>) {
    pendingFocus.current = toggle;
    setSearchOpen(false);
  }

  function handleSearchKeyDown(e: KeyboardEvent<HTMLInputElement>, toggle: RefObject<HTMLButtonElement | null>) {
    if (e.key !== "Escape") return;
    e.preventDefault();
    closeSearch(toggle);
  }

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-paper focus:px-4 focus:py-2 focus:text-ink"
      >
        Skip to content
      </a>

      <div aria-hidden="true" className="h-[114px] md:h-[195px] w-full" />

      <header
        className={`fixed top-0 left-0 right-0 z-50 bg-paper border-b transition-[box-shadow,border-color] duration-300 ease-out ${
          scrolled ? "shadow-header border-line-soft" : "shadow-header-rest border-transparent"
        }`}
      >
        <span role="status" className="sr-only">
          {isPending ? "Searching…" : ""}
        </span>
        {isPending && (
          <div aria-hidden="true" className="absolute top-0 left-0 w-full h-[2px] bg-wash-strong overflow-hidden z-[60]">
            <div className="h-full w-full bg-brand animate-loading-bar" />
          </div>
        )}

        <div
          className={`border-b bg-paper overflow-hidden transition-[max-height,opacity,border-color,visibility] duration-300 ease-out ${
            scrolled ? "max-h-0 opacity-0 invisible border-transparent" : "max-h-16 opacity-100 visible border-line-soft"
          }`}
        >
          <div className="max-w-7xl mx-auto px-6 h-8 flex items-center justify-between gap-4 text-[10px] md:text-[11px] font-sans uppercase tracking-widest text-muted">
            <span className="min-w-0 truncate">{currentDate}</span>

            {latestIssueUrl ? (
              <a href={latestIssueUrl} target="_blank" rel="noopener noreferrer" className={issueLinkClass}>
                Latest Issue <span aria-hidden="true">→</span>
                <span className="sr-only"> (opens in new tab)</span>
              </a>
            ) : (
              <Link href="/issues" className={issueLinkClass}>
                Latest Issue <span aria-hidden="true">→</span>
              </Link>
            )}
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6">
          <div
            className={`flex items-center justify-between transition-[height] duration-300 ease-out ${
              scrolled ? "h-16" : "h-20 md:h-28"
            }`}
          >
            <div className="flex-1 basis-0 flex items-center">
              <button
                ref={hamburgerRef}
                type="button"
                aria-label={mobileOpen ? "Close menu" : "Open menu"}
                aria-expanded={mobileOpen}
                aria-controls={mobileOpen ? "site-menu" : undefined}
                onClick={() => {
                  setMobileOpen(!mobileOpen);
                  setSearchOpen(false);
                }}
                className={`-m-2 p-2 flex flex-col gap-1.5 group transition-[opacity,transform,visibility] duration-200 ease-out ${
                  scrolled
                    ? "md:visible md:opacity-100 md:translate-x-0"
                    : "md:invisible md:opacity-0 md:-translate-x-4 md:pointer-events-none"
                }`}
              >
                {(["scale-x-[0.833]", "scale-x-[0.667]", "scale-x-[0.833]"] as const).map((scale, i) => (
                  <span
                    key={i}
                    aria-hidden="true"
                    className={`block h-[2px] w-6 origin-left bg-ink group-hover:bg-brand transition-[transform,background-color] duration-200 ease-out ${
                      scrolled ? scale : "scale-x-100"
                    }`}
                  />
                ))}
              </button>
            </div>

            <div className="flex-none flex items-center justify-center">
              <Link href="/" className="block relative group">
                <div
                  className={`relative transition-[width,height] duration-300 ease-out ${
                    scrolled ? "h-8 w-[120px]" : "h-10 md:h-20 w-[180px] md:w-[300px]"
                  }`}
                >
                  <Image
                    src="/logo-header.png"
                    alt="The Manila Collegian home"
                    fill
                    sizes="(max-width: 768px) 180px, 300px"
                    className="object-contain"
                    preload
                  />
                </div>
              </Link>
            </div>

            <div className="flex-1 basis-0 flex justify-end items-center">
              <div className="hidden md:flex items-center justify-end relative">
                <button
                  ref={desktopToggleRef}
                  type="button"
                  aria-label="Open search"
                  aria-expanded={searchOpen}
                  aria-controls="desktop-search"
                  onClick={() => openSearch(desktopInputRef)}
                  className={`text-subtle hover:text-brand p-2 transition-[opacity,transform,visibility,color] duration-200 ease-out ${
                    searchOpen ? "invisible opacity-0 scale-95" : "visible opacity-100 scale-100"
                  }`}
                >
                  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </button>

                <div
                  id="desktop-search"
                  className={`absolute right-0 top-1/2 -translate-y-1/2 w-48 lg:w-60 duration-200 ease-out ${
                    searchOpen
                      ? "visible opacity-100 translate-x-0 transition-[opacity,transform]"
                      : "invisible opacity-0 translate-x-4 pointer-events-none transition-[opacity,transform,visibility]"
                  }`}
                >
                  <form role="search" action="/search" onSubmit={handleSearch} className="flex items-center relative w-full">
                    <label htmlFor="site-search-desktop" className="sr-only">
                      Search articles
                    </label>
                    <input
                      ref={desktopInputRef}
                      id="site-search-desktop"
                      name="q"
                      type="search"
                      placeholder={isPending ? "SEARCHING..." : "SEARCH..."}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      onKeyDown={(e) => handleSearchKeyDown(e, desktopToggleRef)}
                      onBlur={() => {
                        if (!query.trim()) setSearchOpen(false);
                      }}
                      readOnly={isPending}
                      aria-busy={isPending}
                      className="w-full bg-transparent border-b border-line focus:border-brand text-[11px] font-sans font-bold uppercase tracking-widest py-1 pl-0 pr-6 text-ink-soft placeholder:text-faint transition-colors"
                    />
                  </form>
                </div>
              </div>

              <button
                ref={mobileToggleRef}
                type="button"
                aria-label={searchOpen ? "Close search" : "Open search"}
                aria-expanded={searchOpen}
                aria-controls="mobile-search"
                onClick={() => (searchOpen ? setSearchOpen(false) : openSearch(mobileInputRef))}
                className="md:hidden text-subtle hover:text-brand -m-2 p-2 transition-colors relative z-10"
              >
                {searchOpen ? (
                  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                ) : (
                  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <nav
            aria-label="Main"
            className={`hidden md:flex justify-center border-t overflow-hidden transition-[max-height,opacity,border-color,visibility] duration-300 ease-out ${
              scrolled ? "max-h-0 opacity-0 invisible border-transparent" : "max-h-20 opacity-100 visible border-line-faint"
            }`}
          >
            <div className="h-12 flex items-center flex-wrap justify-center gap-x-6 lg:gap-x-10 gap-y-2">
              {NAV.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className="text-[12px] font-sans font-bold uppercase tracking-[0.25em] text-muted hover:text-brand transition-colors relative group"
                >
                  {item.name}
                  <span
                    aria-hidden="true"
                    className="absolute -bottom-1 left-0 h-px w-full bg-brand origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-200 ease-out"
                  />
                </Link>
              ))}
            </div>
          </nav>
        </div>

        <div
          id="mobile-search"
          className={`md:hidden absolute top-full left-0 right-0 bg-paper border-t border-line-soft px-6 py-4 shadow-xl duration-200 ease-out z-40 ${
            searchOpen
              ? "visible opacity-100 translate-y-0 transition-[opacity,transform]"
              : "invisible opacity-0 -translate-y-2 pointer-events-none transition-[opacity,transform,visibility]"
          }`}
        >
          <form role="search" action="/search" onSubmit={handleSearch} className="relative flex items-center">
            <label htmlFor="site-search-mobile" className="sr-only">
              Search articles
            </label>
            <input
              ref={mobileInputRef}
              id="site-search-mobile"
              name="q"
              type="search"
              placeholder={isPending ? "SEARCHING..." : "SEARCH..."}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => handleSearchKeyDown(e, mobileToggleRef)}
              readOnly={isPending}
              aria-busy={isPending}
              className="w-full bg-wash border-none rounded-lg px-4 py-3 text-xs font-sans font-bold uppercase tracking-widest text-ink-soft focus:ring-1 focus:ring-brand transition-colors"
            />
            {isPending && (
              <div className="absolute right-3">
                <svg aria-hidden="true" className="animate-spin h-4 w-4 text-brand" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
              </div>
            )}
          </form>
        </div>

        {mobileOpen && (
          <nav
            id="site-menu"
            aria-label="Menu"
            className="absolute top-full left-0 right-0 bg-paper border-t border-line-soft p-8 flex flex-col gap-6 shadow-2xl transition-[opacity,transform] duration-200 ease-out starting:opacity-0 starting:-translate-y-2"
          >
            {NAV.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                aria-current={isActive(item.href) ? "page" : undefined}
                className="text-sm font-sans font-black uppercase tracking-widest text-center hover:text-brand transition-colors"
                onClick={() => setMobileOpen(false)}
              >
                {item.name}
              </Link>
            ))}
          </nav>
        )}
      </header>
    </>
  );
}
