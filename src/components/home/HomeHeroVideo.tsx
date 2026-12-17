"use client";

import { useState } from "react";

export function HomeHeroVideo() {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <video
      className="absolute inset-0 h-full w-full object-cover motion-reduce:hidden"
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      poster="/images/home-hero-poster.jpg"
      aria-hidden="true"
      onError={() => setFailed(true)}
    >
      <source src="/videos/home-hero-sequence.mp4" type="video/mp4" />
    </video>
  );
}
