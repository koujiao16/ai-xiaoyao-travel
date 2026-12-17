"use client";

import { ProductShowcaseCard } from "@/components/products/ProductShowcaseCard";
import type { ProductCardContent } from "@/lib/product-card-content";
import { useCallback, useEffect, useRef, useState } from "react";
import { IconArrowRight } from "@/components/ui/Icons";
import styles from "./HomeShowcase.module.css";

export function JourneyGallery({ items, isZh, compact = true }: { items: ProductCardContent[]; isZh: boolean; compact?: boolean }) {
  const hasMultiple = items.length > 1;
  const gallery = useRef<HTMLDivElement>(null);
  const [bounds, setBounds] = useState({ start: true, end: false });
  const update = useCallback(() => {
    const el = gallery.current;
    if (el) setBounds({ start: el.scrollLeft < 2, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 2 });
  }, []);
  useEffect(() => {
    const el = gallery.current;
    if (!el) return;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [update]);
  function move(direction: number) {
    const el = gallery.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const gap = parseFloat(getComputedStyle(el).columnGap);
    el.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  const buttonClass = "inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#262626]/25 bg-white text-[#262626] transition-colors hover:bg-[#e8f5f3] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#262626] disabled:cursor-default disabled:opacity-30 disabled:hover:bg-white motion-reduce:transition-none";
  return <>
    {hasMultiple && <div className="mb-2 mt-4 flex justify-end gap-3 sm:hidden">
      <button type="button" aria-label={isZh ? "上一条线路" : "Previous journey"} aria-controls="journey-gallery" disabled={bounds.start} onClick={() => move(-1)} className={buttonClass}><IconArrowRight className="h-5 w-5 rotate-180" /></button>
      <button type="button" aria-label={isZh ? "下一条线路" : "Next journey"} aria-controls="journey-gallery" disabled={bounds.end} onClick={() => move(1)} className={buttonClass}><IconArrowRight className="h-5 w-5" /></button>
    </div>}
    <div ref={gallery} id="journey-gallery" role="region" aria-label={hasMultiple ? (isZh ? "精选线路，可横向滑动" : "Selected journeys, horizontally scrollable") : (isZh ? "精选线路" : "Selected journeys")} tabIndex={hasMultiple ? 0 : undefined} onScroll={update} onKeyDown={e => {
      if (e.target !== e.currentTarget) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); move(e.key === "ArrowRight" ? 1 : -1); }
    }} className={`${styles.journeyGrid} ${compact ? "" : styles.journeyGridWide} ${hasMultiple ? styles.journeyGridMultiple : ""} focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#262626]`}>
      {items.map(item => <ProductShowcaseCard key={item.id} item={item} isZh={isZh} compact={compact} />)}
    </div>
  </>;
}
