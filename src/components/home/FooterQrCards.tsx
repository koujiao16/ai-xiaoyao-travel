"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { WECHAT_QR_SRC, XIAOHONGSHU_ID, XIAOHONGSHU_QR_SRC } from "@/lib/contact";

export function FooterQrCards({ isZh }: { isZh: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<{ label: string; src: string } | null>(null);
  const cards = [
    { label: isZh ? "微信" : "WeChat", src: WECHAT_QR_SRC },
    { label: isZh ? "小红书" : "Xiaohongshu", src: XIAOHONGSHU_QR_SRC, id: XIAOHONGSHU_ID },
  ];
  return <>
    <div className="grid gap-4 sm:grid-cols-2 lg:max-w-2xl">
      {cards.map(card => <button key={card.src} type="button" aria-haspopup="dialog" aria-label={`${isZh ? "放大" : "Enlarge"} ${card.label}`} onClick={() => { setActive(card); dialog.current?.showModal(); }} className="group flex min-w-0 items-center gap-5 rounded-3xl border border-[#262626]/10 bg-[#F7F7F4] p-5 text-left transition-colors hover:bg-[#efefe9] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#262626] motion-reduce:transition-none">
        <span className="relative block h-28 w-28 shrink-0 rounded-xl bg-white"><Image src={card.src} alt={card.label} fill unoptimized sizes="112px" className="object-contain p-1" /></span>
        <span className="min-w-0"><span className="block text-base font-medium">{card.label}</span>{card.id && <span className="mt-1 block break-words text-xs text-[#62625d]">ID: {card.id}</span>}<span className="mt-3 block text-xs text-[#62625d]">{isZh ? "点击放大二维码" : "Tap to enlarge QR code"}</span></span>
      </button>)}
    </div>
    <dialog ref={dialog} aria-label={active?.label ?? (isZh ? "二维码" : "QR code")} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }} className="m-auto max-h-[90dvh] w-[min(420px,92vw)] overflow-auto rounded-3xl bg-white p-5 text-[#262626] shadow-xl backdrop:bg-black/50">
      <div className="flex items-center justify-between gap-4"><p className="font-medium">{active?.label}</p><button type="button" autoFocus onClick={() => dialog.current?.close()} className="rounded-full border border-[#262626]/20 px-4 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#262626]">{isZh ? "关闭" : "Close"}</button></div>
      {active && <div className="relative mt-5 aspect-square w-full"><Image src={active.src} alt={active.label} fill unoptimized sizes="400px" className="object-contain" /></div>}
    </dialog>
  </>;
}
