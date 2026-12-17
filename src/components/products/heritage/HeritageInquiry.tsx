"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { buildProductInquiryUrl } from "@/lib/product-inquiry";

export function HeritageInquiry({title,isZh,contactHref}:{title:string;isZh:boolean;contactHref:string}){
 const [date,setDate]=useState(""),[tbd,setTbd]=useState(true),[group,setGroup]=useState(""),[hotel,setHotel]=useState(""),[requests,setRequests]=useState(""),[footerVisible,setFooterVisible]=useState(false),[compact,setCompact]=useState(false),[editing,setEditing]=useState(false),[opened,setOpened]=useState(false);
 const t=(zh:string,en:string)=>isZh?zh:en;
 useEffect(()=>{const footer=document.querySelector("footer");const observer=new IntersectionObserver(([entry])=>setFooterVisible(entry.isIntersecting));if(footer)observer.observe(footer);const scroll=()=>setCompact(window.scrollY>850);scroll();window.addEventListener("scroll",scroll,{passive:true});return()=>{observer.disconnect();window.removeEventListener("scroll",scroll);};},[]);
 function inquire(){window.open(buildProductInquiryUrl(title,window.location.pathname,{date:tbd?"":date,group,hotel,requests},isZh?"zh":"en"),"_blank","noopener,noreferrer");setOpened(true);}
 const input="mt-1.5 h-9 w-full min-w-0 rounded-xl border border-[#dfe5dd] bg-[#fcfcf9] px-3 text-sm text-[#202d32] placeholder:text-[#52656c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#087d70]";
 const collapsed=compact&&!editing;
 return <>
  <aside id="trip-inquiry" aria-labelledby="trip-inquiry-title" className="scroll-mt-28 rounded-[22px] border border-[#dce3da] bg-white p-5 shadow-[0_5px_22px_rgb(41_64_48_/_0.05)] lg:sticky lg:top-24">
   <p className="text-[11px] font-medium tracking-[0.16em] text-[#64705f]">{t("专属旅行咨询","PLAN WITH OUR LOCAL TEAM")}</p><h2 id="trip-inquiry-title" className="mt-2 font-[family-name:var(--font-display)] text-[23px] font-semibold text-[#2d493b]">{t("规划这段旅程","Plan This Trip")}</h2><p className="mt-2 text-sm leading-relaxed text-[#52656c]">{t("分享初步计划，由本地团队与您确认。","Share your plans with our local team.")}</p>
   <div className={collapsed?"hidden lg:block":"hidden"}><p className="mt-4 text-sm leading-relaxed text-[#52656c]">{t("日期：","Date: ")}{tbd||!date?t("待定","To be confirmed"):date}<br/>{t("人数：","Group: ")}{group||t("待定","To be confirmed")}</p><button type="button" onClick={()=>setEditing(true)} className="mt-3 rounded text-xs text-[#087d70] underline underline-offset-4">{t("编辑询盘需求","Edit inquiry details")}</button></div>
   <div className={collapsed?"mt-5 grid gap-4 lg:hidden":"mt-5 grid gap-4"}>
    <div><label htmlFor="heritage-travel-date" className="text-xs text-[#344d51]">{t("预计出行日期","Travel date")}</label><div className="mt-1.5 flex items-center justify-between gap-3"><input id="heritage-travel-date" type="date" value={date} disabled={tbd} onChange={e=>setDate(e.target.value)} className={`${input} mt-0 disabled:opacity-40`}/><label className="flex shrink-0 items-center gap-1 text-xs text-[#52656c]"><input type="checkbox" checked={tbd} onChange={e=>setTbd(e.target.checked)}/>{t("待定","TBC")}</label></div></div>
    <label className="text-xs text-[#344d51]">{t("团队人数","Group size")}<input value={group} maxLength={100} onChange={e=>setGroup(e.target.value)} placeholder={t("人数或待定","Guests or to be confirmed")} className={input}/></label>
    <details className="border-t border-[#ebeee7] pt-3"><summary className="cursor-pointer text-xs text-[#52656c]">{t("酒店偏好与其他需求","Hotel preference & requests")}</summary><div className="mt-3 grid gap-3"><label className="text-xs text-[#344d51]">{t("酒店偏好","Hotel preference")}<input value={hotel} maxLength={200} onChange={e=>setHotel(e.target.value)} className={input}/></label><label className="text-xs text-[#344d51]">{t("特殊需求","Special requests")}<textarea rows={2} value={requests} maxLength={1500} onChange={e=>setRequests(e.target.value)} className={`${input} h-auto resize-y py-2`}/></label></div></details>
    {editing&&compact&&<button type="button" onClick={()=>setEditing(false)} className="text-left text-[10px] text-[#087d70]">{t("收起","Collapse")}</button>}
   </div>
   <button type="button" onClick={inquire} className="brand-primary mt-5 w-full rounded-full px-3 py-3 text-xs font-semibold">{t("WhatsApp 快速询盘","Send Inquiry on WhatsApp")}</button><Link href={contactHref} className="mt-3 block rounded-full border border-[#d9e3da] py-2.5 text-center text-xs text-[#52656c]">{t("其他联系入口","Other contact options")}</Link><p className="mt-3 text-xs leading-relaxed text-[#52656c]">{t("打开聊天编辑界面，由您核对后发送。","Opens a draft chat for you to review and send.")}</p>{opened&&<p role="status" className="mt-2 text-[10px] text-[#087d70]">{t("请在 WhatsApp 中核对并发送。","Review and send in WhatsApp.")}</p>}
  </aside>
  {!footerVisible&&<div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#dfe5dd] bg-white/95 p-3 pb-[max(.75rem,env(safe-area-inset-bottom))] lg:hidden"><button type="button" onClick={inquire} className="brand-primary block w-full rounded-full px-5 py-3 text-sm font-medium">{t("WhatsApp 询盘","WhatsApp inquiry")}</button></div>}
 </>;
}
