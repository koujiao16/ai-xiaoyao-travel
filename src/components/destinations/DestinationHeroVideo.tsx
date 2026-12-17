"use client";

import { useEffect, useRef, useState } from "react";

const refreshedDestinations = new Set(["shaanxi", "henan", "northeast"]);

export function DestinationHeroVideo({ slug, isZh }: { slug: string; isZh: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnabled(!motion.matches);
    update();
    motion.addEventListener("change", update);
    return () => motion.removeEventListener("change", update);
  }, []);

  if (!enabled || failed) return null;

  const directory = refreshedDestinations.has(slug) ? "/videos/destinations/full" : "/videos/destinations";
  return <>
    <video ref={video} src={`${directory}/${slug}.mp4`} poster={`${directory}/${slug}.webp`}
      className="absolute inset-0 h-full w-full object-cover" muted autoPlay loop playsInline preload="metadata" aria-hidden="true"
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)} />
    <button type="button" className="absolute right-3 top-3 z-10 rounded-full border border-white/60 bg-[#183c43]/90 px-3 py-2 text-xs text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      onClick={() => {
        const player = video.current;
        if (!player) return;
        if (player.paused) void player.play().catch(() => {});
        else player.pause();
      }}>
      {playing ? (isZh ? "暂停视频" : "Pause video") : (isZh ? "播放视频" : "Play video")}
    </button>
  </>;
}
