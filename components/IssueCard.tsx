"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import PostImage from "@/components/ui/PostImage";
import { CloseIcon, CollapseIcon, DownloadIcon, ExpandIcon } from "@/components/ui/icons";
import { iconButtonClass, Kicker, kickerClass, textLinkClass } from "@/components/ui/primitives";
import { toDrivePreview, toDriveView, toPlainText } from "@/lib/format";

interface Props {
  title: string;
  cover?: string;
  /** Raw Google Drive (or other) link to the issue PDF. */
  pdfLink?: string;
}

export default function IssueCard({ title, cover, pdfLink }: Props) {
  const name = toPlainText(title);
  const coverBox = (
    <div className="relative rounded-card overflow-hidden shadow-raised">
      <div
        aria-hidden="true"
        className="absolute inset-y-0 left-0 w-1 bg-linear-to-r from-ink/10 to-transparent z-10 pointer-events-none"
      />
      <PostImage
        src={cover}
        alt=""
        sizes="(max-width: 768px) 50vw, 25vw"
        className="aspect-[3/4]"
        imgClassName="transition-transform duration-300 ease-out group-hover:scale-105"
      />
    </div>
  );

  if (!pdfLink) {
    return (
      <div className="min-w-0">
        {coverBox}
        <p className="mt-4 text-sm font-serif font-bold text-ink-soft line-clamp-2 [overflow-wrap:anywhere]">{name}</p>
        <Kicker className="mt-1">PDF unavailable</Kicker>
      </div>
    );
  }

  return <IssueReader name={name} cover={coverBox} pdfLink={pdfLink} />;
}

function IssueReader({ name, cover, pdfLink }: { name: string; cover: ReactNode; pdfLink: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const touchStart = useRef<number | null>(null);
  const touchEnd = useRef<number | null>(null);
  const titleId = useId();

  const previewUrl = toDrivePreview(pdfLink);
  const viewUrl = toDriveView(pdfLink);

  // showModal() makes the page inert but does not stop it scrolling.
  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  const open = () => {
    setHasOpened(true);
    setIsOpen(true);
    dialogRef.current?.showModal();
    // Start on Close so Escape and Tab still work before the user clicks into the PDF.
    closeRef.current?.focus();
  };

  const close = () => dialogRef.current?.close();

  // Fires for the Close button, Escape and backdrop clicks alike.
  const handleClose = () => {
    setIsOpen(false);
    setIsFullscreen(false);
    triggerRef.current?.focus();
  };

  const handleTouchEnd = () => {
    const start = touchStart.current;
    const end = touchEnd.current;
    touchStart.current = null;
    touchEnd.current = null;
    if (start === null || end === null) return;
    if (end - start > 50) close();
  };

  return (
    <div className="min-w-0">
      <button
        ref={triggerRef}
        type="button"
        onClick={open}
        aria-haspopup="dialog"
        className="group block w-full min-w-0 text-left active:scale-[0.97] transition-transform duration-200 ease-out"
      >
        {cover}
        <span className="mt-4 block text-sm font-serif font-bold text-ink-soft group-hover:text-brand transition-colors duration-150 ease-out line-clamp-2 [overflow-wrap:anywhere]">
          {name}
        </span>
        <span className={`mt-1 block ${kickerClass} text-muted`}>
          Read Issue <span aria-hidden="true">→</span>
        </span>
      </button>

      <dialog
        ref={dialogRef}
        aria-labelledby={titleId}
        onClose={handleClose}
        onClick={(e) => {
          if (e.target === e.currentTarget) close();
        }}
        className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none border-0 p-4 sm:p-6 bg-scrim/80 backdrop-blur-sm backdrop:bg-transparent open:flex items-center justify-center opacity-0 open:opacity-100 starting:open:opacity-0 transition-[opacity,display,overlay] transition-discrete duration-200 ease-out"
      >
        <div
          className={`flex flex-col overflow-hidden bg-paper shadow-overlay ${
            isFullscreen ? "fixed inset-0 rounded-none" : "relative w-full max-w-6xl h-[80dvh] md:h-[90dvh] rounded-card"
          }`}
        >
          <div
            className="absolute top-0 left-0 right-0 h-14 bg-paper/90 backdrop-blur-md border-b border-line-soft z-10 flex items-center justify-between gap-4 px-4"
            onTouchStart={(e) => {
              touchStart.current = e.targetTouches[0].clientY;
            }}
            onTouchMove={(e) => {
              touchEnd.current = e.targetTouches[0].clientY;
            }}
            onTouchEnd={handleTouchEnd}
          >
            <p
              id={titleId}
              className="sr-only sm:not-sr-only sm:min-w-0 sm:flex-1 sm:truncate text-xs font-bold uppercase tracking-widest text-muted"
            >
              Reading: <span className="text-ink">{name}</span>
            </p>
            <p aria-hidden="true" className="sm:hidden text-xs text-muted font-bold uppercase tracking-widest">
              Swipe down to close
            </p>

            <div className="flex shrink-0 items-center gap-2">
              <a
                href={viewUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Open PDF in a new tab"
                className={iconButtonClass("ghost")}
              >
                <DownloadIcon />
              </a>
              <button
                type="button"
                onClick={() => setIsFullscreen((f) => !f)}
                aria-label={isFullscreen ? "Exit full screen" : "Full screen"}
                aria-pressed={isFullscreen}
                className={iconButtonClass("ghost", "max-sm:hidden")}
              >
                {isFullscreen ? <CollapseIcon /> : <ExpandIcon />}
              </button>
              <div aria-hidden="true" className="w-px h-4 bg-line mx-1" />
              <button
                ref={closeRef}
                type="button"
                onClick={close}
                aria-label="Close"
                className={iconButtonClass("ghost")}
              >
                <CloseIcon />
              </button>
            </div>
          </div>

          <div className="relative flex-1 w-full mt-14 bg-wash-strong">
            {!loaded && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-6 text-center">
                <p className="font-serif italic text-muted">Loading issue…</p>
                <a
                  href={viewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={textLinkClass}
                >
                  Open in Google Drive
                </a>
              </div>
            )}
            {hasOpened && (
              <iframe
                src={previewUrl}
                title={`${name} (PDF)`}
                allow="autoplay"
                onLoad={() => setLoaded(true)}
                className={`absolute inset-0 w-full h-full transition-opacity duration-200 ease-out ${
                  loaded ? "opacity-100" : "opacity-0 pointer-events-none"
                }`}
              />
            )}
          </div>
        </div>
      </dialog>
    </div>
  );
}
