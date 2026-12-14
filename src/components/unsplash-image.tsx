"use client";

import Image, { type ImageLoaderProps } from "next/image";
import type { Photo } from "@/lib/photos";

/**
 * Ask Unsplash's image servers for the size the browser needs, in WebP or AVIF where
 * supported. The image never passes through PassMark's own server.
 */
function unsplashLoader({ src, width, quality }: ImageLoaderProps): string {
  const params = new URLSearchParams({
    w: String(width),
    q: String(quality ?? 75),
    auto: "format",
    fit: "max",
  });
  return `${src}?${params}`;
}

export function UnsplashImage({
  photo,
  sizes,
  priority = false,
  className,
}: {
  photo: Photo;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <Image
      loader={unsplashLoader}
      src={photo.src}
      alt={photo.alt}
      fill
      sizes={sizes}
      quality={75}
      preload={priority}
      className={className}
      style={{ objectFit: "cover", objectPosition: photo.focus }}
    />
  );
}
