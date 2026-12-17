"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { usePublicAttractionPhotos } from "@/components/products/heritage/PublicAttractionPhotos";
import { localApprovedPhotos } from "@/lib/public-attractions/local-approved";
import { PhotoCredit } from "./PhotoCredit";
import styles from "./DestinationEditorial.module.css";

export type DestinationPlace = { id: string; title: string; description: string; position?: string; journeyHref?: string };

export function DestinationAttractionGallery({ places, isZh }: { places: DestinationPlace[]; isZh: boolean }) {
  const photos = usePublicAttractionPhotos();
  const [active, setActive] = useState<string | null>(null);
  const [failed, setFailed] = useState<Set<string>>(() => new Set());
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const items = places.flatMap(place => {
    const current = photos.find(photo => photo.id === place.id && !failed.has(photo.url));
    const photo = current ?? localApprovedPhotos.find(photo => photo.id === place.id && !failed.has(photo.url));
    return photo ? [{ ...place, photo }] : [];
  });
  const selected = items.find(item => item.id === active);
  function markFailed(url: string) { setFailed(previous => new Set(previous).add(url)); }

  return <>
    <div className={styles.mosaic}>
      {items.map((item, index) => <button key={item.id} type="button" aria-haspopup="dialog" className={styles.attraction}
        onClick={event => {
          trigger.current = event.currentTarget;
          setActive(item.id);
          dialog.current?.showModal();
          closeButton.current?.focus();
        }}>
        <span className={styles.attractionImage}>
          <Image src={item.photo.url} alt="" fill sizes={index === 0 ? "(min-width: 1280px) 475px, (min-width: 768px) 38vw, 92vw" : "(min-width: 1280px) 350px, (min-width: 640px) 30vw, 48vw"}
            style={{ objectPosition: item.position }} className={styles.image} onError={() => markFailed(item.photo.url)} />
          <span className={styles.photoTitle}>{item.title}</span>
        </span>
        <span className={styles.placeDescription}>{item.description}</span>
      </button>)}
    </div>
    <dialog ref={dialog} aria-labelledby="destination-place-title" className={styles.dialog}
      onClose={() => { setActive(null); trigger.current?.focus({ preventScroll: true }); }}
      onClick={event => {
        if (event.target !== event.currentTarget) return;
        const bounds = event.currentTarget.getBoundingClientRect();
        if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.current?.close();
      }}>
      <div className={styles.dialogHeader}>
        <h3 id="destination-place-title">{selected?.title}</h3>
        <button ref={closeButton} type="button" className={styles.outline} onClick={() => dialog.current?.close()}>{isZh ? "关闭" : "Close"}</button>
      </div>
      {selected && <>
        <div className={styles.dialogPhoto}><Image src={selected.photo.url} alt={selected.title} fill sizes="(min-width: 800px) 750px, 90vw" className="object-contain" onError={() => markFailed(selected.photo.url)} /></div>
        <div className={styles.dialogBody}>
          <p>{selected.description}</p>
          <PhotoCredit photo={selected.photo} isZh={isZh} detailed />
          {selected.journeyHref && <Link href={selected.journeyHref} className={styles.textLink}>{isZh ? "查看包含此景区的行程" : "See the journey featuring this site"}<span aria-hidden> ↗</span></Link>}
        </div>
      </>}
    </dialog>
  </>;
}
