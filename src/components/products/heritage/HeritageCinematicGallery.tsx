"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { TripPhoto } from "../sample/TripGallery";
import { DissolvePhoto } from "./DissolvePhoto";
import { nextGalleryIndex } from "./heritage-editorial";
import styles from "./HeritageGallery.module.css";

export type CinematicPhoto = TripPhoto & {
  id: string;
  region: string;
  position?: string;
};

const INTERVAL = 7000;
const FADE = 1200;
const SIZES = "(min-width: 1280px) 884px, (min-width: 1024px) 65vw, 94vw";
const number = (n: number) => String(n).padStart(2, "0");

function GalleryIcon({ name }: { name: "left" | "right" | "pause" | "play" | "expand" }) {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    {name === "left" && <path d="m15 4-8 8 8 8" />}
    {name === "right" && <path d="m9 4 8 8-8 8" />}
    {name === "pause" && <path d="M9 5v14M15 5v14" />}
    {name === "play" && <path d="m9 5 11 7-11 7z" />}
    {name === "expand" && <path d="M9 4H4v5m11-5h5v5m0 6v5h-5M4 15v5h5" />}
  </svg>;
}

export function HeritageCinematicGallery({ photos, otherPhotos, isZh }: {
  photos: CinematicPhoto[];
  otherPhotos: TripPhoto[];
  isZh: boolean;
}) {
  const [active, setActive] = useState(0);
  const [request, setRequest] = useState<{ index: number; manual: boolean } | null>(null);
  const [incoming, setIncoming] = useState<number | null>(null);
  const [loaded, setLoaded] = useState<Set<string>>(() => new Set());
  const [failed, setFailed] = useState<Set<string>>(() => new Set());
  const [hover, setHover] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [transitions, setTransitions] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const filmstrip = useRef<HTMLDivElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const suppressClickUntil = useRef(0);
  const t = (zh: string, en: string) => isZh ? zh : en;
  const fullGallery = [...photos, ...otherPhotos];
  const current = photos[active];
  const playing = photos.length > 1 && !hover && !paused && !reduced && visible && lightbox === null;
  const next = photos.findIndex((_, offset) => {
    const candidate = photos[nextGalleryIndex(active, offset + 1, photos.length)];
    return candidate !== current && !failed.has(candidate.src);
  });
  const autoNext = next < 0 ? null : nextGalleryIndex(active, next + 1, photos.length);
  const requested = request?.index ?? null;
  const prepared = incoming ?? requested ?? autoNext;
  const requestedSrc = requested === null ? undefined : photos[requested]?.src;

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const motion = () => setReduced(query.matches);
    const visibility = () => setVisible(!document.hidden);
    motion();
    visibility();
    setReady(true);
    query.addEventListener("change", motion);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      query.removeEventListener("change", motion);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  useEffect(() => {
    if (!playing || requested !== null || incoming !== null || autoNext === null) return;
    const timer = window.setTimeout(() => setRequest({ index: autoNext, manual: false }), transitions ? INTERVAL - FADE : INTERVAL);
    return () => window.clearTimeout(timer);
  }, [autoNext, incoming, playing, requested, transitions]);

  useEffect(() => {
    if (!request || incoming !== null || !requestedSrc || !loaded.has(requestedSrc)) return;
    if (!request.manual && !playing) {
      setRequest(null);
      return;
    }
    // Establish the decoded image at zero opacity before starting the dissolve.
    let second = 0;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setIncoming(request.index));
    });
    return () => {
      cancelAnimationFrame(first);
      cancelAnimationFrame(second);
    };
  }, [incoming, loaded, playing, request, requestedSrc]);

  useEffect(() => {
    if (incoming === null) return;
    const timer = window.setTimeout(() => {
      setActive(incoming);
      setRequest(current => current?.index === incoming ? null : current);
      setIncoming(null);
      setTransitions(value => value + 1);
    }, reduced ? 0 : FADE);
    return () => window.clearTimeout(timer);
  }, [incoming, reduced]);

  useEffect(() => {
    const strip = filmstrip.current;
    const selected = strip?.querySelector<HTMLButtonElement>('[aria-pressed="true"]');
    if (!strip || !selected) return;
    const left = selected.offsetLeft;
    const right = left + selected.offsetWidth;
    if (left < strip.scrollLeft || right > strip.scrollLeft + strip.clientWidth) {
      strip.scrollTo({ left: left - (strip.clientWidth - selected.offsetWidth) / 2, behavior: reduced ? "instant" : "smooth" });
    }
  }, [active, reduced]);

  if (!current) return null;

  function choose(index: number) {
    setPaused(true);
    if (failed.has(photos[index].src)) return;
    setRequest(index === (incoming ?? active) ? null : { index, manual: true });
  }

  function move(delta: number) {
    for (let step = 1; step < photos.length; step++) {
      const candidate = nextGalleryIndex(requested ?? incoming ?? active, delta * step, photos.length);
      if (!failed.has(photos[candidate].src)) {
        choose(candidate);
        return;
      }
    }
  }

  function openGallery(button: HTMLButtonElement) {
    if (performance.now() < suppressClickUntil.current) return;
    opener.current = button;
    setPaused(true);
    setRequest(null);
    setLightbox(active);
    dialog.current?.showModal();
  }

  function moveLightbox(delta: number) {
    setLightbox(index => index === null ? null : nextGalleryIndex(index, delta, fullGallery.length));
  }

  const layers = prepared === null || prepared === active ? [active] : [active, prepared];

  return <section
    aria-label={t("景区摄影画廊", "Cinematic attraction gallery")}
    data-gallery="heritage"
    data-ready={ready}
    data-active-index={active}
    data-transition-count={transitions}
    data-autoplay={playing ? "playing" : "paused"}
    className={styles.stage}
    onMouseEnter={() => { if (matchMedia("(hover: hover)").matches) setHover(true); }}
    onMouseLeave={() => setHover(false)}
    onKeyDown={event => {
      if (event.defaultPrevented || event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      move(event.key === "ArrowLeft" ? -1 : 1);
    }}
  >
    <button
      type="button"
      className={styles.imageButton}
      aria-label={t("放大当前图片", "Enlarge current image")}
      onClick={event => openGallery(event.currentTarget)}
      onTouchStart={event => {
        touch.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
      }}
      onTouchCancel={() => { touch.current = null; }}
      onTouchEnd={event => {
        if (!touch.current) return;
        const dx = event.changedTouches[0].clientX - touch.current.x;
        const dy = event.changedTouches[0].clientY - touch.current.y;
        touch.current = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
          suppressClickUntil.current = performance.now() + 450;
          move(dx < 0 ? 1 : -1);
        }
      }}
    >
      {layers.map(index => {
        const photo = photos[index];
        const phase = active === index ? "current" : incoming === index ? "incoming" : "preload";
        return <span key={photo.id} className={styles.scene} data-phase={phase} data-moving={playing}>
          <Image src={photo.src} alt={index === active ? photo.alt : ""} fill sizes={SIZES}
            priority={index === 0 && active === 0} loading={index === 0 && active === 0 ? undefined : "eager"}
            style={{ objectPosition: photo.position, transformOrigin: photo.position }} className={styles.sceneImage}
            onLoad={() => setLoaded(images => new Set(images).add(photo.src))}
            onError={() => {
              setFailed(images => new Set(images).add(photo.src));
              setRequest(value => value?.index === index ? null : value);
            }}
          />
        </span>;
      })}
      <span className={styles.scrim} aria-hidden="true" />
    </button>

    <div className={styles.tools}>
      <button type="button" className={styles.tool} onClick={event => openGallery(event.currentTarget)}
        aria-label={t("查看全部图片", "View all photos")}>
        <GalleryIcon name="expand" /><span>{t("查看全部图片", "View all photos")}</span>
      </button>
      {photos.length > 1 && !reduced && <button type="button" className={styles.tool}
        aria-label={paused ? t("继续自动轮播", "Resume slideshow") : t("暂停自动轮播", "Pause slideshow")}
        onClick={() => {
          if (!paused) setRequest(null);
          setPaused(value => !value);
        }}>
        <GalleryIcon name={paused ? "play" : "pause"} />
      </button>}
    </div>

    {photos.length > 1 && <>
      <button type="button" className={`${styles.arrow} ${styles.previous}`} onClick={() => move(-1)}
        aria-label={t("上一张", "Previous photo")}><GalleryIcon name="left" /></button>
      <button type="button" className={`${styles.arrow} ${styles.next}`} onClick={() => move(1)}
        aria-label={t("下一张", "Next photo")}><GalleryIcon name="right" /></button>
    </>}

    <div className={styles.overlay}>
      <div className={styles.captions} aria-live={playing ? "off" : "polite"}>
        {layers.filter(index => index === active || index === incoming).map(index => <div
          key={photos[index].id} className={styles.caption}
          data-phase={index === active ? "current" : "incoming"}
          data-leaving={incoming !== null && index === active}
          aria-hidden={index !== active}
        >
          <span className={styles.region}>{photos[index].region}</span>
          <span className={styles.title}>{photos[index].alt}</span>
        </div>)}
      </div>
      <div className={styles.bottom}>
        <div className={styles.filmstrip} ref={filmstrip} aria-label={t("景区照片缩略图", "Attraction photo thumbnails")}>
          {photos.map((photo, index) => <button key={photo.id} type="button" className={styles.thumbnail}
            aria-label={`${t("图片", "Photo")} ${index + 1}: ${photo.alt}`}
            aria-pressed={index === active} disabled={failed.has(photo.src)} onClick={() => choose(index)}>
            <Image src={photo.src} alt="" fill sizes="64px" />
          </button>)}
        </div>
        <span className={styles.counter}>{number(active + 1)} / {number(photos.length)}</span>
      </div>
    </div>

    <dialog ref={dialog} aria-label={t("完整产品画廊", "Full product gallery")}
      onClose={() => { setLightbox(null); opener.current?.focus(); }}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}
      onKeyDown={event => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.stopPropagation();
        event.preventDefault();
        moveLightbox(event.key === "ArrowLeft" ? -1 : 1);
      }}
      className="m-auto max-h-[94dvh] w-[min(1120px,94vw)] rounded-3xl bg-white p-4 text-[#262626] backdrop:bg-black/70"
    >
      {lightbox !== null && <>
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm">{number(lightbox + 1)} / {number(fullGallery.length)}</span>
          <button type="button" autoFocus onClick={() => dialog.current?.close()} className="rounded-full border px-4 py-2 text-sm">
            {t("关闭", "Close")}
          </button>
        </div>
        <div className="relative mt-3 h-[64dvh]">
          <DissolvePhoto photo={fullGallery[lightbox]} reduced={reduced} contain sizes="94vw" />
        </div>
        <div className="mt-3 flex items-center justify-between gap-3">
          <button type="button" className={styles.lightboxArrow} onClick={() => moveLightbox(-1)} aria-label={t("上一张", "Previous photo")}><GalleryIcon name="left" /></button>
          <p className="text-center text-sm">{fullGallery[lightbox].alt}</p>
          <button type="button" className={styles.lightboxArrow} onClick={() => moveLightbox(1)} aria-label={t("下一张", "Next photo")}><GalleryIcon name="right" /></button>
        </div>
      </>}
    </dialog>
  </section>;
}
