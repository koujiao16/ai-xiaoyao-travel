"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./HeritageProduct.module.css";

export function HeritageSectionNav({ sections, label }: {
  sections: readonly { id: string; label: string }[];
  label: string;
}) {
  const bar = useRef<HTMLElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    const nav = bar.current;
    const product = nav?.closest<HTMLElement>("main");
    if (!nav || !product) return;
    const header = product.closest("[data-marketing-page]")?.querySelector<HTMLElement>(":scope > header");
    const targets = sections.map(section => document.getElementById(section.id));
    let frame = 0;
    let readingLine = 0;

    function update() {
      frame = 0;
      let current = sections[0]?.id;
      for (const target of targets) {
        if (target && target.getBoundingClientRect().top <= readingLine + 2) current = target.id;
      }
      setActive(current);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    function measure() {
      const top = Math.ceil(header?.getBoundingClientRect().height ?? 0);
      const height = Math.ceil(nav!.getBoundingClientRect().height);
      readingLine = top + height + 18;
      product!.style.setProperty("--trip-main-nav-height", `${top}px`);
      product!.style.setProperty("--trip-reading-offset", `${readingLine}px`);
      schedule();
    }

    const observer = new ResizeObserver(measure);
    observer.observe(nav);
    observer.observe(product);
    if (header) observer.observe(header);
    measure();
    // Correct a direct fragment jump after measuring both sticky bars.
    const fragment = window.location.hash.slice(1);
    if (sections.some(section => section.id === fragment)) {
      document.getElementById(fragment)?.scrollIntoView({ behavior: "instant" });
    }
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
    };
  }, [sections]);

  useEffect(() => {
    const viewport = rail.current;
    const item = viewport?.querySelector<HTMLElement>('[aria-current="location"]');
    if (!viewport || !item || viewport.scrollWidth <= viewport.clientWidth) return;
    const outer = viewport.getBoundingClientRect();
    const inner = item.getBoundingClientRect();
    if (inner.left >= outer.left && inner.right <= outer.right) return;
    viewport.scrollTo({
      left: viewport.scrollLeft + inner.left - outer.left - (outer.width - inner.width) / 2,
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }, [active]);

  return (
    <nav ref={bar} className={styles.sectionNav} aria-label={label}>
      <div ref={rail} className={styles.navRail}>
        {sections.map(section => (
          <a
            key={section.id}
            href={`#${section.id}`}
            aria-current={active === section.id ? "location" : undefined}
            className={active === section.id ? "brand-primary" : undefined}
          >
            {section.label}
          </a>
        ))}
      </div>
    </nav>
  );
}
