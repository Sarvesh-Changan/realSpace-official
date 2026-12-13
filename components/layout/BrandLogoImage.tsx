"use client";

import { useState } from "react";
import type { CSSProperties } from "react";
import Image from "next/image";

interface BrandLogoImageProps {
  src?: string;
  fallbackSrc: string;
  alt: string;
  width: number;
  height: number;
  sizes?: string;
  className?: string;
  style?: CSSProperties;
  priority?: boolean;
}

export function BrandLogoImage({
  src,
  fallbackSrc,
  alt,
  ...imageProps
}: BrandLogoImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const currentSrc = src || fallbackSrc;

  return (
    <Image
      {...imageProps}
      src={failedSrc === currentSrc ? fallbackSrc : currentSrc}
      alt={alt}
      unoptimized
      onError={() => setFailedSrc(currentSrc)}
    />
  );
}
