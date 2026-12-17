"use client";
import Image from "next/image";
import { useRef, useState } from "react";
export type TripPhoto = { src: string; alt: string };
export function TripGallery({ photos, isZh }: { photos: TripPhoto[]; isZh: boolean }) {
  const [current, setCurrent] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const touch = useRef<{x:number;y:number}|null>(null);
  const photo = photos[current];
  const move = (n: number) => setCurrent(i => (i + n + photos.length) % photos.length);
  return <div>
    <div onTouchStart={e=>{touch.current={x:e.touches[0].clientX,y:e.touches[0].clientY};}} onTouchEnd={e=>{if(!touch.current)return;const dx=e.changedTouches[0].clientX-touch.current.x,dy=e.changedTouches[0].clientY-touch.current.y;touch.current=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy))move(dx<0?1:-1);}} className="relative overflow-hidden rounded-[28px] bg-white shadow-[0_10px_30px_rgb(28_55_49_/_0.12)]">
      <button type="button" aria-label={isZh ? "打开完整画廊" : "Open full gallery"} onClick={()=>dialog.current?.showModal()} className="relative block aspect-[16/10] w-full overflow-hidden rounded-[28px] focus-visible:outline focus-visible:outline-2"><Image key={photo.src} src={photo.src} alt={photo.alt} fill priority sizes="(min-width:1024px) 75vw, 95vw" className="object-cover" /></button>
      {photos.length>1&&<><button type="button" aria-label={isZh ? "上一张" : "Previous image"} onClick={()=>move(-1)} className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#262626] shadow-md">←</button><button type="button" aria-label={isZh ? "下一张" : "Next image"} onClick={()=>move(1)} className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#262626] shadow-md">→</button></>}
      <span className="absolute bottom-4 right-4 rounded-full bg-white/95 px-3 py-1.5 text-xs text-[#262626]">{current+1} / {photos.length}</span>
    </div>
    <div className="mt-4 flex gap-3 overflow-x-auto pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{photos.map((p,i)=><button type="button" key={p.src} aria-label={`${isZh?"图片":"Photo"} ${i+1}: ${p.alt}`} aria-pressed={i===current} onClick={()=>setCurrent(i)} className="relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 border-transparent shadow-sm aria-pressed:border-[#087d70]"><Image src={p.src} alt="" fill sizes="96px" className="object-cover" /></button>)}</div>
    <dialog ref={dialog} aria-label={isZh ? "产品图片画廊" : "Product photo gallery"} onClick={e=>{if(e.target===e.currentTarget)dialog.current?.close();}} onKeyDown={e=>{if(e.key==='ArrowLeft'){e.preventDefault();move(-1);}if(e.key==='ArrowRight'){e.preventDefault();move(1);}}} className="m-auto max-h-[92dvh] w-[min(1100px,94vw)] rounded-3xl bg-white p-4 text-[#262626] backdrop:bg-black/60">
      <div className="mb-3 flex items-center justify-between"><span aria-live="polite">{current+1} / {photos.length}</span><button autoFocus type="button" onClick={()=>dialog.current?.close()} className="rounded-full border px-4 py-2">{isZh ? "关闭" : "Close"}</button></div>
      <div className="relative h-[65dvh]"><Image src={photo.src} alt={photo.alt} fill sizes="94vw" className="object-contain" /></div>
      <div className="mt-3 flex items-center justify-between gap-3"><button type="button" disabled={photos.length<2} onClick={()=>move(-1)} className="rounded-full border px-4 py-2">{isZh ? "上一张" : "Previous"}</button><p className="text-center text-sm">{photo.alt}</p><button type="button" disabled={photos.length<2} onClick={()=>move(1)} className="rounded-full border px-4 py-2">{isZh ? "下一张" : "Next"}</button></div>
    </dialog>
  </div>;
}
