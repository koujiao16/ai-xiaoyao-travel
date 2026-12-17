"use client";

import Image from "next/image";
import { useState } from "react";

const defaultArtwork = "/images/hero-xian-wall.svg";

export function PageHeroImage({ src = defaultArtwork, alt }: { src?: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    // The frame's gradient remains visible if the decorative backup also fails.
    return src === defaultArtwork ? null : (
      <div
        aria-hidden="true"
        data-hero-image-fallback
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${defaultArtwork})` }}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={src === defaultArtwork ? "" : alt}
      fill
      priority
      unoptimized
      sizes="(min-width: 1280px) 520px, (min-width: 1024px) 42vw, 95vw"
      className="object-cover"
      onError={() => setFailed(true)}
    />
  );
}
