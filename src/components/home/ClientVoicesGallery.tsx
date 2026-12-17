"use client";

import rhythm from "@/components/site/MarketingRhythm.module.css";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Container } from "@/components/ui/Container";
import type { ClientVoice } from "@/lib/client-voices";
import type { SiteLocale } from "@/lib/locale-paths";
import { HomeSectionHeading } from "./HomeSectionHeading";
import styles from "./ClientVoicesGallery.module.css";

type Copy = typeof translations.en | typeof translations.zh;

const translations = {
  zh: {
    title: "来自客户的真实声音", subtitle: "真实旅程，真实反馈。", view: "查看完整反馈",
    pause: "暂停滚动", resume: "继续滚动", close: "关闭", zoom: "放大图片", fit: "适合窗口",
    row: "客户反馈第", rowEnd: "轨", translated: "译文", summary: "反馈摘要",
  },
  en: {
    title: "Client Voices", subtitle: "Real journeys. Real feedback.", view: "View full feedback",
    pause: "Pause motion", resume: "Resume motion", close: "Close", zoom: "Zoom in", fit: "Fit to window",
    row: "Feedback track ", rowEnd: "", translated: "Translation", summary: "Feedback summary",
  },
};

function VoiceRail({ items, locale, copy, number, speed, animating, reduced, onOpen }: {
  items: ClientVoice[];
  locale: SiteLocale;
  copy: Copy;
  number: number;
  speed: number;
  animating: boolean;
  reduced: boolean;
  onOpen: (item: ClientVoice, opener: HTMLButtonElement, primary: HTMLButtonElement) => void;
}) {
  const viewport = useRef<HTMLDivElement>(null);
  const original = useRef<HTMLDivElement>(null);
  const primary = useRef(new Map<string, HTMLButtonElement>());
  const stride = useRef(0);
  const initialized = useRef(false);
  const resumeAfter = useRef(0);
  const touching = useRef(false);
  const [loop, setLoop] = useState(false);

  useEffect(() => {
    const scroller = viewport.current;
    const group = original.current;
    if (!scroller || !group) return;
    const measure = () => {
      stride.current = group.getBoundingClientRect().width;
      const canLoop = !reduced && items.length > 1 && stride.current > scroller.clientWidth + 2;
      if (!canLoop) initialized.current = false;
      setLoop(canLoop);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(scroller);
    observer.observe(group);
    measure();
    return () => observer.disconnect();
  }, [items.length, reduced]);

  useEffect(() => {
    const scroller = viewport.current;
    if (!scroller || !loop || !animating) return;
    if (!initialized.current) {
      initialized.current = true;
      if (speed < 0 && !scroller.scrollLeft) scroller.scrollTo({ left: Math.floor(stride.current), behavior: "instant" });
    }

    let time = 0;
    let frame = 0;
    let offset = scroller.scrollLeft;
    let lastScroll = scroller.scrollLeft;
    function tick(now: number) {
      if (!scroller) return;
      const elapsed = time ? Math.min(40, now - time) : 0;
      time = now;
      const distance = stride.current;
      if (touching.current || now < resumeAfter.current || scroller.scrollLeft !== lastScroll) {
        offset = scroller.scrollLeft;
      } else if (distance > 0) {
        offset += speed * elapsed / 1000;
        if (offset < 0 || offset >= distance) offset = ((offset % distance) + distance) % distance;
        scroller.scrollTo({ left: offset, behavior: "instant" });
      }
      lastScroll = scroller.scrollLeft;
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [animating, loop, speed]);

  const finishTouch = () => { touching.current = false; resumeAfter.current = performance.now() + 850; };
  return <div ref={viewport} className={styles.viewport} tabIndex={items.length > 1 ? 0 : undefined}
    role="region" aria-label={`${copy.row}${number}${copy.rowEnd}`}
    onTouchStart={() => { touching.current = true; }}
    onTouchEnd={finishTouch} onTouchCancel={finishTouch}
    onWheel={() => { resumeAfter.current = performance.now() + 850; }}
    onKeyDown={event => {
      if (event.target !== event.currentTarget || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      event.currentTarget.scrollBy({ left: event.key === "ArrowLeft" ? -260 : 260, behavior: reduced ? "instant" : "smooth" });
    }}>
    <div className={styles.track}>
      {[0, ...(loop ? [1] : [])].map(repetition => <div className={styles.group} key={repetition}
        ref={repetition === 0 ? original : undefined} aria-hidden={repetition ? true : undefined}>
        {items.map(item => <button key={item.id} className={styles.card} type="button"
          ref={repetition === 0 ? el => {
            if (el) primary.current.set(item.id, el);
            else primary.current.delete(item.id);
          } : undefined}
          tabIndex={repetition ? -1 : undefined}
          aria-haspopup="dialog" aria-label={`${copy.view} · ${item.source[locale]}`}
          onClick={event => onOpen(item, event.currentTarget, primary.current.get(item.id) ?? event.currentTarget)}>
          <span className={styles.source}>{item.source[locale]}</span>
          <span className={styles.preview}>
            {item.previewImage
              ? <Image src={item.previewImage} alt="" fill sizes="(min-width: 1024px) 340px, 270px" />
              : <span className={styles.quote}>{item.excerpt[locale]}</span>}
          </span>
          {item.translated?.[locale] && !item.previewImage && <span className={styles.translation}>{copy.translated}</span>}
          <span className={styles.view}>{copy.view}<span aria-hidden="true">↗</span></span>
        </button>)}
      </div>)}
    </div>
  </div>;
}

export function ClientVoicesGallery({ items, locale }: { items: ClientVoice[]; locale: SiteLocale }) {
  const [hover, setHover] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(true);
  const [reduced, setReduced] = useState(true);
  const [paused, setPaused] = useState(false);
  const [active, setActive] = useState<ClientVoice | null>(null);
  const [zoom, setZoom] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const keyboardOpener = useRef(false);
  const copy = translations[locale];
  const split = Math.ceil(items.length / 2);
  const rows = items.length >= 6 ? [items.slice(0, split), items.slice(split)] : [items];
  const animating = !hover && !focused && !hidden && !reduced && !paused && active === null;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReduced(media.matches);
    const updateVisibility = () => setHidden(document.hidden);
    updateMotion();
    updateVisibility();
    media.addEventListener("change", updateMotion);
    document.addEventListener("visibilitychange", updateVisibility);
    return () => {
      media.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", updateVisibility);
    };
  }, []);

  function open(item: ClientVoice, trigger: HTMLButtonElement, primary: HTMLButtonElement) {
    opener.current = trigger.tabIndex < 0 ? primary : trigger;
    keyboardOpener.current = trigger.matches(":focus-visible");
    setActive(item);
    setZoom(false);
    dialog.current?.showModal();
    closeButton.current?.focus();
  }

  return <section id="client-voices" aria-labelledby="client-voices-heading" className={`${rhythm.module} ${styles.section}`}>
    <Container>
      <HomeSectionHeading id="client-voices-heading" title={copy.title} description={copy.subtitle}
        eyebrow={locale === "zh" ? "CLIENT VOICES" : undefined} />
      <div className={`${rhythm.body} ${styles.wall}`} data-moving={animating}
        onPointerEnter={event => { if (event.pointerType === "mouse") setHover(true); }}
        onPointerLeave={() => setHover(false)}
        onFocusCapture={event => setFocused(event.target.matches(":focus-visible"))}
        onBlurCapture={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }}>
        {rows.map((row, index) => <VoiceRail key={index} items={row} locale={locale} copy={copy} number={index + 1}
          speed={index === 0 ? 17 : -14} animating={animating} reduced={reduced} onOpen={open} />)}
      </div>
      {items.length > 1 && !reduced && <div className={styles.footer}>
        <button type="button" className={styles.control} onClick={() => setPaused(value => !value)}>
          {paused ? copy.resume : copy.pause}
        </button>
      </div>}
    </Container>
    <dialog ref={dialog} className={styles.dialog} aria-label={copy.view}
      onClose={() => {
        setActive(null);
        opener.current?.focus({ preventScroll: true });
        setFocused(keyboardOpener.current);
      }}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const { left, right, top, bottom } = event.currentTarget.getBoundingClientRect();
        if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) dialog.current?.close();
      }}>
      <div className={styles.tools}>
        <p>{active?.source[locale]}</p>
        <button type="button" className={styles.control} aria-pressed={zoom} onClick={() => setZoom(value => !value)}>
          {zoom ? copy.fit : copy.zoom}
        </button>
        <button ref={closeButton} type="button" className={styles.control} onClick={() => dialog.current?.close()}>{copy.close}</button>
      </div>
      {active && <div className={styles.feedbackSummary}>
        <p className={styles.summaryLabel}>{copy.summary}{active.translated?.[locale] && ` · ${copy.translated}`}</p>
        <p>{active.excerpt[locale]}</p>
      </div>}
      {active && <div className={styles.fullImage} data-zoom={zoom}>
        <Image src={active.image} alt={active.source[locale]}
          width={active.width ?? 1200} height={active.height ?? 1800} sizes={zoom ? "1200px" : "(min-width: 980px) 900px, 90vw"} />
      </div>}
    </dialog>
  </section>;
}
