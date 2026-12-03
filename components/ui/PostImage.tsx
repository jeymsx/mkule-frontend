"use client";

import Image from "next/image";
import { useState } from "react";

interface PostImageProps {
  src?: string;
  /** Empty string when the image only repeats the headline next to it. */
  alt: string;
  sizes: string;
  priority?: boolean;
  /** Classes for the sized wrapper (aspect ratio, radius, background). */
  className?: string;
  /** Classes for the <img> itself (hover zoom, grayscale, ...). */
  imgClassName?: string;
}

/**
 * Featured image in a fixed-ratio box. When there is no image, or it fails
 * to load (the backend is down), the box keeps its size and shows the
 * masthead mark instead of a broken-image icon.
 */
export default function PostImage({ src, alt, sizes, priority, className = "", imgClassName = "" }: PostImageProps) {
  const [failed, setFailed] = useState(false);
  const showImage = src && !failed;

  return (
    <span className={`relative block overflow-hidden bg-wash-strong ${className}`}>
      {showImage ? (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          onError={() => setFailed(true)}
          className={`object-cover ${imgClassName}`}
        />
      ) : (
        <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
          <Image src="/logomark.png" alt="" width={48} height={48} className="w-1/5 max-w-12 h-auto opacity-15 grayscale" />
        </span>
      )}
    </span>
  );
}
