import Link from "next/link";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  basePath: string;
  className?: string;
}

/** Read a `?page=` search param: positive integers only, anything else is page 1. */
export function parsePage(raw: string | string[] | undefined): number {
  const n = Number(Array.isArray(raw) ? raw[0] : raw);
  return Number.isInteger(n) && n > 0 ? n : 1;
}

type PageItem = number | "gap";

/** First, last and the pages around the current one, with gaps collapsed. */
function getPages(current: number, total: number): PageItem[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const shown = [1, current - 1, current, current + 1, total]
    .filter((p, i, all) => p >= 1 && p <= total && all.indexOf(p) === i)
    .sort((a, b) => a - b);

  const items: PageItem[] = [];
  shown.forEach((page, i) => {
    const prev = shown[i - 1];
    if (prev !== undefined && page - prev === 2) items.push(prev + 1);
    else if (prev !== undefined && page - prev > 2) items.push("gap");
    items.push(page);
  });
  return items;
}

const STEP =
  "group flex items-center gap-2 px-4 py-2 text-[10px] font-sans font-black uppercase tracking-widest";
const NUMBER = "relative w-10 h-10 items-center justify-center text-[11px] font-sans font-black";

export default function Pagination({ currentPage, totalPages, basePath, className = "mt-20 pt-16" }: PaginationProps) {
  if (totalPages <= 1) return null;

  const getPageLink = (page: number) => {
    if (page === 1) return basePath;
    const separator = basePath.includes("?") ? "&" : "?";
    return `${basePath}${separator}page=${page}`;
  };

  // On narrow screens only the pages next to the current one are shown.
  const visibility = (page: number) => (Math.abs(page - currentPage) <= 1 ? "flex" : "hidden sm:flex");

  return (
    <nav aria-label="Pagination" className={`flex flex-col items-center gap-8 border-t border-line-soft ${className}`}>
      <span className="text-[10px] font-sans font-black uppercase tracking-[0.3em] text-subtle">
        Page {currentPage} of {totalPages}
      </span>

      <div className="flex flex-wrap items-center justify-center gap-1.5">
        {currentPage > 1 ? (
          <Link
            href={getPageLink(currentPage - 1)}
            rel="prev"
            aria-label="Previous page"
            className={`${STEP} text-ink-soft hover:text-brand transition-[color,transform] duration-200 ease-out active:scale-[0.97]`}
          >
            <span aria-hidden="true" className="transition-transform duration-200 ease-out group-hover:-translate-x-1">
              ←
            </span>
            Prev
          </Link>
        ) : (
          <span aria-disabled="true" className={`${STEP} text-ghost cursor-not-allowed`}>
            Prev
          </span>
        )}

        <div className="flex items-center">
          {getPages(currentPage, totalPages).map((item, i) =>
            item === "gap" ? (
              <span key={`gap-${i}`} aria-hidden="true" className="hidden sm:block w-6 text-center text-subtle">
                …
              </span>
            ) : item === currentPage ? (
              <span
                key={item}
                aria-current="page"
                className={`${NUMBER} flex text-brand after:absolute after:bottom-2 after:w-1 after:h-1 after:bg-brand after:rounded-full`}
              >
                <span className="sr-only">Page {item}</span>
                <span aria-hidden="true">{String(item).padStart(2, "0")}</span>
              </span>
            ) : (
              <Link
                key={item}
                href={getPageLink(item)}
                className={`${NUMBER} ${visibility(item)} text-subtle hover:text-ink transition-[color,transform] duration-200 ease-out active:scale-[0.97]`}
              >
                <span className="sr-only">Page {item}</span>
                <span aria-hidden="true">{String(item).padStart(2, "0")}</span>
              </Link>
            )
          )}
        </div>

        {currentPage < totalPages ? (
          <Link
            href={getPageLink(currentPage + 1)}
            rel="next"
            aria-label="Next page"
            className={`${STEP} text-ink-soft hover:text-brand transition-[color,transform] duration-200 ease-out active:scale-[0.97]`}
          >
            Next
            <span aria-hidden="true" className="transition-transform duration-200 ease-out group-hover:translate-x-1">
              →
            </span>
          </Link>
        ) : (
          <span aria-disabled="true" className={`${STEP} text-ghost cursor-not-allowed`}>
            Next
          </span>
        )}
      </div>
    </nav>
  );
}
