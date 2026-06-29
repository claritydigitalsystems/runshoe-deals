"use client";

import Image from "next/image";
import { useState } from "react";
import { FALLBACK_IMAGE } from "@/lib/productImage";

type Props = {
  /** Resolved local path, e.g. from productImage(). */
  src: string;
  alt: string;
  /** Responsive sizes hint for the optimizer (matches the rendered layout). */
  sizes: string;
  /** Extra classes applied to the <img> (object-fit, transitions, etc.). */
  className?: string;
  priority?: boolean;
};

/**
 * next/image wrapper for the local category shoe photos in /public/shoes.
 * Uses `fill`, so the parent must be positioned (relative/absolute) and sized.
 * If the resolved file 404s at runtime, swaps to the generic fallback image —
 * the last line of defense behind productImage()'s category mapping.
 */
export function ShoeImage({ src, alt, sizes, className, priority }: Props) {
  const [resolvedSrc, setResolvedSrc] = useState(src);

  return (
    <Image
      src={resolvedSrc}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={className}
      onError={() => {
        if (resolvedSrc !== FALLBACK_IMAGE) setResolvedSrc(FALLBACK_IMAGE);
      }}
    />
  );
}
