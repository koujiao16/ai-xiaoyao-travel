"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { fleetCategories, fleetPhotoLabels, fleetVehicles, type FleetCategory, type FleetVehicleId } from "@/data/fleet-vehicles";
import { CONTACT_WHATSAPP_URL } from "@/lib/contact";
import { PhotoCredit, type Credit } from "./PhotoCredit";
import styles from "./DestinationEditorial.module.css";

function usePreview() {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = useRef<HTMLButtonElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  function show(button: HTMLButtonElement) {
    trigger.current = button;
    dialog.current?.showModal();
    close.current?.focus();
  }
  return { dialog, close, trigger, show };
}

function PreviewDialog({ preview, title, children, isZh, onClose }: {
  preview: ReturnType<typeof usePreview>; title?: string; children: ReactNode; isZh: boolean; onClose: () => void;
}) {
  return <dialog ref={preview.dialog} aria-label={title ?? (isZh ? "查看详情" : "View details")} className={styles.dialog}
    onClose={() => { onClose(); preview.trigger.current?.focus({ preventScroll: true }); }}
    onClick={event => {
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.target === event.currentTarget && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) event.currentTarget.close();
    }}>
    <div className={styles.dialogHeader}><h3>{title}</h3><button type="button" ref={preview.close} className={styles.outline}
      onClick={() => preview.dialog.current?.close()}>{isZh ? "关闭" : "Close"}</button></div>
    {children}
  </dialog>;
}

type Experience = {
  title: string; category: string; description: string; resource: string; audience: string;
  photo?: { src: string; alt: string; credit: Credit };
};

export function DestinationExperiences({ items, isZh, destination }: { items: Experience[]; isZh: boolean; destination: string }) {
  const [active, setActive] = useState<Experience | null>(null);
  const preview = usePreview();
  const message = active && (isZh ? `您好，我想咨询${destination}特色体验：${active.title}。` : `Hello Xiaoyao Travel, I’d like to ask about this ${destination} experience: ${active.title}.`);
  return <>
    <div className={styles.experiences}>
      {items.map(item => <article key={item.title} className={`${styles.editorialCard} ${styles.signatureCard} ${item.photo ? styles.photographicExperience : ""}`}>
        {item.photo && <div className={styles.cardPhoto}><Image src={item.photo.src} alt={item.photo.alt} fill sizes="(min-width: 1280px) 300px, (min-width: 861px) 24vw, 46vw" className={styles.image} /></div>}
        <p className={styles.caseScope}>{item.category}</p>
        <h3>{item.title}</h3>
        <p>{item.description}</p>
        <button type="button" aria-haspopup="dialog" className={styles.textLink} onClick={event => {
          setActive(item); preview.show(event.currentTarget);
        }}>{isZh ? "查看体验详情" : "Explore experience"} <span aria-hidden>↗</span></button>
      </article>)}
    </div>
    <PreviewDialog preview={preview} title={active?.title} isZh={isZh} onClose={() => setActive(null)}>
      {active && <div className={styles.dialogBody}>
        {active.photo && <>
          <div className={styles.dialogPhoto}><Image src={active.photo.src} alt={active.photo.alt} fill loading="eager" sizes="(min-width: 800px) 750px, 90vw" className="object-contain" /></div>
          <PhotoCredit photo={active.photo.credit} isZh={isZh} detailed />
        </>}
        <p>{active.description}</p>
        <dl className={styles.experienceDetails}>
          <div><dt>{isZh ? "专业资源" : "Specialist resources"}</dt><dd>{active.resource}</dd></div>
          <div><dt>{isZh ? "适合人群" : "Who it’s for"}</dt><dd>{active.audience}</dd></div>
        </dl>
        <a className={`brand-primary ${styles.proposal} w-fit`} href={`${CONTACT_WHATSAPP_URL}?text=${encodeURIComponent(message ?? "")}`} target="_blank" rel="noopener noreferrer">
          {isZh ? "通过 WhatsApp 定制咨询" : "Discuss this experience on WhatsApp"}
        </a>
      </div>}
    </PreviewDialog>
  </>;
}

export function DestinationFleet({ isZh, vehicleIds }: { isZh: boolean; vehicleIds?: readonly FleetVehicleId[] }) {
  const track = useRef<HTMLDivElement>(null);
  const visible = useRef(false);
  const preview = usePreview();
  const [category, setCategory] = useState<FleetCategory | "all">("all");
  const [active, setActive] = useState<typeof fleetVehicles[number] | null>(null);
  const [photoIndex, setPhotoIndex] = useState(0);
  const [scrollable, setScrollable] = useState(false);
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [reduced, setReduced] = useState(true);
  const [interaction, setInteraction] = useState(0);
  const locale = isZh ? "zh" : "en";
  const available = vehicleIds ? fleetVehicles.filter(vehicle => vehicleIds.includes(vehicle.id)) : fleetVehicles;
  const vehicles = category === "all" ? available : available.filter(vehicle => vehicle.category === category);
  const label = (vehicle: typeof fleetVehicles[number]) => `${vehicle.name[locale]} · ${vehicle.seats}${isZh ? " 座" : " seats"}`;
  const photo = active?.photos[photoIndex];
  const filters = Object.keys(fleetCategories) as FleetCategory[];
  const availableFilters = filters.filter(key => available.some(vehicle => vehicle.category === key));
  const move = useCallback((dir: number) => {
    const rail = track.current;
    const card = rail?.firstElementChild;
    if (!rail || !card) return;
    const step = card.getBoundingClientRect().width + (parseFloat(getComputedStyle(rail).gap) || 0);
    const max = rail.scrollWidth - rail.clientWidth;
    const next = dir > 0 && rail.scrollLeft >= max - 2 ? 0 : dir < 0 && rail.scrollLeft < 2 ? max : rail.scrollLeft + dir * step;
    rail.scrollTo({ left: next, behavior: reduced ? "instant" : "smooth" });
  }, [reduced]);
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(media.matches);
    sync(); media.addEventListener("change", sync);
    const observer = new IntersectionObserver(entries => { visible.current = Boolean(entries[0]?.isIntersecting); });
    if (track.current) observer.observe(track.current);
    return () => { media.removeEventListener("change", sync); observer.disconnect(); };
  }, []);
  useEffect(() => {
    const rail = track.current;
    if (!rail) return;
    rail.scrollTo({ left: 0, behavior: "instant" });
    const update = () => setScrollable(rail.scrollWidth - rail.clientWidth > 2);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(rail);
    return () => observer.disconnect();
  }, [category]);
  useEffect(() => {
    if (!scrollable || paused || hover || focus || reduced || active !== null) return;
    const timer = window.setInterval(() => {
      if (!document.hidden && visible.current) move(1);
    }, 6500);
    return () => clearInterval(timer);
  }, [active, focus, hover, interaction, move, paused, reduced, scrollable]);

  return <div className={styles.fleet} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
    onFocusCapture={event => setFocus(event.target.matches(":focus-visible"))}
    onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) setFocus(false); }}>
    {availableFilters.length > 1 && <div className={styles.fleetFilters} role="group" aria-label={isZh ? "按车型筛选" : "Filter by vehicle type"}>
      {(["all", ...availableFilters] as const).map(key => <button type="button" key={key}
        className={styles.outline}
        aria-pressed={category === key} onClick={() => setCategory(key)}>
        {key === "all" ? (isZh ? "全部车型" : "All vehicles") : fleetCategories[key][locale]}
      </button>)}
    </div>}
    <div ref={track} className={`${styles.fleetTrack} ${vehicleIds && vehicles.length === 1 ? styles.singleFleet : ""}`} aria-label={isZh ? "旅游车队车型" : "Tour vehicle models"} role="region"
      onTouchEnd={() => setInteraction(version => version + 1)}>
      {vehicles.map(vehicle => <button key={vehicle.id} data-vehicle={vehicle.id} type="button" className={styles.fleetCard} aria-haspopup="dialog"
        onClick={event => { setActive(vehicle); setPhotoIndex(0); preview.show(event.currentTarget); }}>
        <span className={styles.cardPhoto}><Image src={vehicle.photos[0].src} alt="" fill
          sizes="(min-width: 1024px) 320px, (min-width: 640px) 42vw, 75vw"
          className={vehicle.portraitCover ? "object-contain" : styles.image} /></span>
        <span>{label(vehicle)}</span>
      </button>)}
    </div>
    <div className={styles.fleetFooter}>
      <p>{isZh ? "实际车型与配置以确认方案为准。" : "Vehicles and configuration are confirmed for each group."}</p>
      {available.length > 1 && <div className={styles.fleetControls}>
        <button type="button" className={styles.outline} disabled={!scrollable} aria-label={isZh ? "上一款车型" : "Previous vehicle"} onClick={() => move(-1)}>←</button>
        {!reduced && scrollable && <button type="button" className={styles.outline} onClick={() => setPaused(value => !value)}>{paused ? (isZh ? "继续" : "Resume") : (isZh ? "暂停" : "Pause")}</button>}
        <button type="button" className={styles.outline} disabled={!scrollable} aria-label={isZh ? "下一款车型" : "Next vehicle"} onClick={() => move(1)}>→</button>
      </div>}
    </div>
    <PreviewDialog preview={preview} title={active ? label(active) : undefined} isZh={isZh} onClose={() => setActive(null)}>
      {active && photo && <>
        <div className={styles.dialogPhoto}><Image src={photo.src} alt={`${active.name[locale]} · ${fleetPhotoLabels[photo.kind][locale]}`}
          fill loading="eager" sizes="(min-width: 800px) 750px, 90vw" className="object-contain" /></div>
        <div className={styles.fleetDialogControls} role="group" aria-label={isZh ? "照片角度" : "Photo views"}>
          {active.photos.map(({ kind }, index) => <button key={kind} type="button"
            className={styles.outline}
            aria-pressed={index === photoIndex} onClick={() => setPhotoIndex(index)}>{fleetPhotoLabels[kind][locale]}</button>)}
        </div>
      </>}
    </PreviewDialog>
  </div>;
}
