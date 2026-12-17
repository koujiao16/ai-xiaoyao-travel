"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { TripPhoto } from "../sample/TripGallery";
import styles from "./HeritageGallery.module.css";

export const PHOTO_FADE_MS = 900;

/** Keep the current decoded image on screen until the next responsive image loads. */
export function DissolvePhoto({ photo, sizes, reduced, priority = false, contain = false, onSettled, onFailed }: {
 photo: TripPhoto; sizes: string; reduced: boolean; priority?: boolean; contain?: boolean;
 onSettled?: () => void; onFailed?: () => void;
}) {
 const [shown, setShown] = useState(photo), [incoming, setIncoming] = useState<TripPhoto | null>(null);
 const [ready, setReady] = useState(false), [fading, setFading] = useState(false);
 const { src, alt } = photo;
 const shownRef = useRef(photo), target = useRef(photo.src), finish = useRef<(() => void) | null>(null);
 const callbacks = useRef({ onSettled, onFailed });
 callbacks.current = { onSettled, onFailed }; target.current = photo.src;
 useEffect(() => {
  if (src === shownRef.current.src) { setIncoming(null); setReady(false); setFading(false); return; }
  setIncoming({src,alt}); setReady(false); setFading(false);
 }, [src, alt]);
 useEffect(() => {
  if (!ready || !incoming || incoming.src !== target.current) return;
  let done = false, first = 0, second = 0;
  const commit = () => {
   if (done || incoming.src !== target.current) return;
   done = true; shownRef.current = incoming; setShown(incoming); setIncoming(null); setFading(false); setReady(false);
   callbacks.current.onSettled?.();
  };
  finish.current = commit;
  if (reduced) { commit(); return; }
  // Two paints establish opacity 0 before transitioning; no unloaded frame is shown.
  first = requestAnimationFrame(() => { second = requestAnimationFrame(() => setFading(true)); });
  const fallback = window.setTimeout(commit, PHOTO_FADE_MS + 100);
  return () => { done = true; cancelAnimationFrame(first); cancelAnimationFrame(second); clearTimeout(fallback); finish.current = null; };
 }, [ready, incoming, reduced]);
 const imageClass = contain ? "object-contain" : "object-cover";
 return <span className={styles.frame} data-photo-state={fading ? "fading" : incoming ? "loading" : "settled"} data-shown-src={shown.src}>
  <span className={styles.layer} style={{ opacity: fading ? 0 : 1 }}><Image src={shown.src} alt={shown.alt} fill sizes={sizes} priority={priority} className={imageClass}/></span>
  {incoming && <span className={styles.layer} style={{ opacity: fading ? 1 : 0 }} onTransitionEnd={e => { if (e.target === e.currentTarget && e.propertyName === "opacity" && fading) finish.current?.(); }}>
   <Image src={incoming.src} alt="" aria-hidden fill sizes={sizes} loading="eager" className={imageClass}
    onLoad={() => { if (incoming.src === target.current) setReady(true); }}
    onError={() => { if (incoming.src !== target.current) return; setIncoming(null); setReady(false); setFading(false); callbacks.current.onFailed?.(); }}/>
  </span>}
 </span>;
}
