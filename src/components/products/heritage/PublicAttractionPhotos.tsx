"use client";
import { createContext, useContext, useEffect, useState } from "react";
import Image from "next/image";
import type { PublicAttractionPhoto } from "@/lib/public-attractions/types";
import type { TripPhoto } from "../sample/TripGallery";
import { localApprovedPhotos } from "@/lib/public-attractions/local-approved";
import { imageApprovals } from "@/lib/public-attractions/approvals";
import { attractionImageAttributions } from "@/lib/image-attributions";
import { HeritageCinematicGallery } from "./HeritageCinematicGallery";

const PhotoContext = createContext<PublicAttractionPhoto[]>([]);
export function PublicAttractionPhotos({ children }: { children: React.ReactNode }) {
  const [photos, setPhotos] = useState<PublicAttractionPhoto[]>(localApprovedPhotos);
  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    async function load(attempt = 0) {
      try {
        const response = await fetch("/api/public/attraction-images", { signal: controller.signal, cache: "no-store" });
        const data = response.ok ? await response.json() : { photos: [] };
        if (controller.signal.aborted) return;
        if (Array.isArray(data.photos) && data.photos.length) { setPhotos(current => { const updated = new Map(current.map(p => [p.id, p])); for (const photo of data.photos as PublicAttractionPhoto[]) updated.set(photo.id, photo); return [...updated.values()]; }); return; }
      } catch { if (controller.signal.aborted) return; }
      // Bounded retry for transient connectivity. Never substitute unreviewed images.
      if (attempt < 2) timer = setTimeout(() => void load(attempt + 1), (attempt + 1) * 2000);
    }
    void load();
    return () => { controller.abort(); if (timer) clearTimeout(timer); };
  }, []);
  return <PhotoContext.Provider value={photos}>{children}</PhotoContext.Provider>;
}
export const usePublicAttractionPhotos = () => useContext(PhotoContext);

export function ScenicPhoto({ photo, isZh, sizes = "(min-width:1280px) 760px, (min-width:640px) 60vw, 80vw" }: { photo: PublicAttractionPhoto; isZh: boolean; sizes?: string }) {
  const [broken, setBroken] = useState(false);
  if (broken) return null;
  return <figure className="min-w-0">
    <div className="relative aspect-[16/10] overflow-hidden rounded-[18px] bg-[#e8e8df]">
      <Image src={photo.url} alt={photo.alt} fill sizes={sizes} className="object-cover" onError={() => setBroken(true)} />
    </div>
    <figcaption className="mt-2 text-xs leading-relaxed text-[#64705f]">
      {photo.alt}
      <details className="mt-1"><summary className="cursor-pointer underline underline-offset-2">{isZh ? "图片来源与许可" : "Photo credit & licence"}</summary>
        <p className="mt-2">{photo.credit}</p>
        <a href={photo.sourcePage} target="_blank" rel="noopener noreferrer" className="underline">{isZh ? "来源原页" : "Original source"}</a>{" · "}
        <a href={photo.licenseUrl} target="_blank" rel="noopener noreferrer" className="underline">{photo.license}</a>
        <p>{photo.modification}</p>
      </details>
    </figcaption>
  </figure>;
}

export function HeritageScenicGallery({ isZh, otherPhotos }: { isZh: boolean; otherPhotos: TripPhoto[] }) {
  const photos = usePublicAttractionPhotos();
  const scenic = [
    { slug: "terracotta", position: "50% 55%" },
    { slug: "hukou", position: "50% 52%" },
    { slug: "henan-longmen-grottoes", position: "50% 38%" },
    { slug: "city-wall", position: "54% 49%" },
    { slug: "everbright-city", position: "50% 50%" },
    { slug: "baota-mountain", position: "50% 38%" },
  ].flatMap(({ slug, position }) => {
    // Keep the editorial order and bilingual titles stable when the live photo changes.
    const approval = imageApprovals.find(item => item.slug === slug);
    const photo = photos.find(item => item.id === approval?.id);
    const attribution = attractionImageAttributions.find(item => item.id === slug);
    if (!photo || !attribution) return [];
    return [{
      id: photo.id, src: photo.url,
      alt: isZh ? attribution.nameZh : attribution.nameEn,
      region: slug === "henan-longmen-grottoes" ? "Discover Henan" : "Discover Shaanxi",
      position,
    }];
  });

  return <><HeritageCinematicGallery photos={scenic} otherPhotos={otherPhotos} isZh={isZh} />
    {photos.length > 0 && <details className="mt-3 text-xs leading-6 text-[#64705f]"><summary className="cursor-pointer underline">{isZh ? "景区图片署名及许可" : "Attraction photo credits & licences"}</summary>
      <ul className="mt-2 space-y-3">{photos.map(p => <li key={p.id}>{p.alt} — {p.credit}{" · "}<a className="underline" href={p.sourcePage} target="_blank" rel="noopener noreferrer">{isZh ? "来源" : "Source"}</a>{" · "}<a className="underline" href={p.licenseUrl} target="_blank" rel="noopener noreferrer">{p.license}</a><p>{p.modification}</p></li>)}</ul>
    </details>}
  </>;
}
