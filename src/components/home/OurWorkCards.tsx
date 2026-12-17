"use client";

import { useRef, useState } from "react";
import Link from "next/link";

type Clip = { id: string; available: boolean; hasPreview: boolean };
type Work = { id: string; title: string; description: string; cover: string; detail?: string; videos: Clip[]; detailHref?: string };
const source = (id: string) => `/videos/our-work/${id}.mp4`;

function WorkCard({ item, large, isZh, open, claimPreview }: {
  item: Work;
  large: boolean;
  isZh: boolean;
  open: (item: Work, opener: HTMLButtonElement, playOnOpen: boolean) => void;
  claimPreview: (stop: () => void) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const requested = useRef(false);
  const pointer = useRef("");
  const [previewing, setPreviewing] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);
  const clip = item.videos.find(v => v.available);
  function stop() {
    requested.current = false;
    if (video.current) {
      video.current.pause();
      if (video.current.currentTime > 0) video.current.currentTime = 0;
    }
    setPreviewing(false);
  }
  const coverClass = `relative block w-full overflow-hidden rounded-[24px] bg-[#e8e5de] text-left ${large ? "aspect-[4/3] lg:aspect-auto lg:h-[620px]" : "aspect-video lg:h-[244px] lg:aspect-auto"}`;
  const poster = (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={item.cover} alt={item.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.025]" />
  );
  return <article id={`case-${item.id}`} className={`group min-w-0 scroll-mt-32 ${large ? "lg:row-span-2" : ""}`}>
    {clip ? <button type="button" aria-label={`${isZh ? "播放" : "Play"} ${item.title}`} aria-haspopup="dialog"
      onPointerDown={event => { pointer.current = event.pointerType; }}
      onClick={event => {
        stop();
        open(item, event.currentTarget, pointer.current !== "touch" && !matchMedia("(pointer: coarse)").matches);
      }}
      onPointerEnter={event => {
        const player = video.current;
        if (event.pointerType !== "mouse" || previewFailed || !clip.hasPreview || !player ||
          matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        claimPreview(stop);
        requested.current = true;
        if (!player.getAttribute("src")) player.src = source(`${clip.id}-preview`);
        void player.play().catch(() => {});
      }} onPointerLeave={stop} onBlur={stop}
      className={coverClass}>
      {poster}
      {clip.hasPreview && <video ref={video} muted playsInline preload="none" aria-hidden="true"
        onPlaying={() => {
          if (requested.current) setPreviewing(true);
          else stop();
        }}
        onError={() => { setPreviewFailed(true); stop(); }} onEnded={stop}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${previewing ? "opacity-100" : "opacity-0"}`} />}
      <span className="absolute bottom-4 right-4 rounded-full border border-white/50 bg-white/90 px-4 py-2 text-xs font-medium text-[#233832]">
        {isZh ? "▶ 观看影片" : "▶ Watch film"}
      </span>
    </button> : <div className={coverClass}>{poster}</div>}
    <h3 className={`mt-4 font-medium tracking-tight text-[#182c31] ${large ? "text-2xl sm:text-3xl" : "text-xl"}`}>{item.title}</h3>
    <p className="mt-2 text-sm leading-relaxed text-[#67706b]">{item.description}</p>
    {item.detail && <p className="mt-2 max-w-prose text-sm leading-relaxed text-[#455a60]">{item.detail}</p>}
    {item.detailHref && <Link href={item.detailHref} className="mt-3 inline-block text-sm font-medium text-[#087d70] underline underline-offset-4">{isZh ? "查看完整案例" : "Explore this case"} <span aria-hidden>↗</span></Link>}
  </article>;
}

export function OurWorkCards({ items, isZh }: { items: Work[]; isZh: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const player = useRef<HTMLVideoElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const stopPreview = useRef<(() => void) | null>(null);
  const [active, setActive] = useState<Work | null>(null);
  const [clipId, setClipId] = useState("");
  const [autoPlay, setAutoPlay] = useState(false);
  const [error, setError] = useState(false);

  function claimPreview(stop: () => void) {
    stopPreview.current?.();
    stopPreview.current = stop;
  }
  function close() {
    player.current?.pause();
    dialog.current?.close();
    setActive(null);
    opener.current?.focus({ preventScroll: true });
  }
  function open(item: Work, trigger: HTMLButtonElement, playOnOpen: boolean) {
    const first = item.videos.find(clip => clip.available);
    if (!first) return;
    stopPreview.current?.();
    opener.current = trigger;
    setActive(item);
    setClipId(first.id);
    setAutoPlay(playOnOpen);
    setError(false);
    dialog.current?.showModal();
  }

  return <>
    <div className="grid gap-9 lg:grid-cols-[1.45fr_1fr] lg:gap-x-8 lg:gap-y-7">
      {items.map((item, i) => <WorkCard key={item.id} item={item} large={i === 0} isZh={isZh} open={open} claimPreview={claimPreview} />)}
    </div>
    <dialog ref={dialog} aria-labelledby={active ? "case-film-title" : undefined} aria-label={active ? undefined : (isZh ? "案例影片" : "Case film")}
      onCancel={event => { event.preventDefault(); close(); }}
      onClick={event => { if (event.target === event.currentTarget) close(); }}
      className="m-auto max-h-[90dvh] w-[min(960px,94vw)] rounded-3xl bg-[#f8f5ef] p-4 text-[#182c31] shadow-xl backdrop:bg-black/50 sm:p-6">
      {active && <>
        <div className="mb-4 flex items-center justify-between gap-4">
          <h3 id="case-film-title" className="text-lg font-medium">{active.title}</h3>
          <button type="button" autoFocus onClick={close} className="shrink-0 rounded-full border border-[#182c31]/20 px-4 py-2">{isZh ? "关闭" : "Close"}</button>
        </div>
        {error ? <div className="overflow-hidden rounded-xl bg-white">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={active.cover} alt="" className="max-h-[55dvh] w-full object-contain" />
          <p role="alert" className="px-4 py-3 text-center">{isZh ? "视频暂时无法播放，请稍后重试。" : "This film is temporarily unavailable. Please try again later."}</p>
        </div> : <video key={clipId} ref={player} src={source(clipId)} poster={active.cover} controls autoPlay={autoPlay} playsInline preload="metadata" onError={() => setError(true)} className="max-h-[65dvh] w-full rounded-xl bg-black object-contain" />}
        {active.videos.length > 1 && <div className="mt-4 flex flex-wrap gap-3">{active.videos.map((clip, i) => <button key={clip.id} type="button" disabled={!clip.available} aria-pressed={clipId === clip.id} onClick={() => {
          if (clip.id === clipId) return;
          player.current?.pause();
          setClipId(clip.id);
          setError(false);
        }} className="rounded-full border border-[#182c31]/20 px-4 py-2 text-sm disabled:opacity-40 aria-pressed:bg-[#dfe6dd]">{i === 0 ? (isZh ? "接机服务" : "Airport Reception") : (isZh ? "车队出发" : "Fleet Departure")}</button>)}</div>}
      </>}
    </dialog>
  </>;
}
