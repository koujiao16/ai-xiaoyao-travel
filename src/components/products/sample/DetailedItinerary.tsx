"use client";
import { useState } from "react";
import type { ProductItineraryDay } from "@/data/products";
import { dayTransportNotes, nextExpandedDays, publicTripText } from "@/lib/trip-itinerary";

export function DetailedItinerary({ days, isZh }: { days: ProductItineraryDay[]; isZh: boolean }) {
  const [mode,setMode] = useState<"simple"|"detailed">("simple");
  const [expanded,setExpanded] = useState<number[]>(days.length ? [days[0].day] : []);
  const t=(zh:string,en:string)=>isZh?zh:en;
  const button="rounded-full border border-[#262626]/20 px-4 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087d70] aria-pressed:bg-[#e8f5f3] aria-pressed:border-[#087d70]";
  return <div className="mt-6">
    <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label={t("行程显示选项","Itinerary display options")}>
      <button type="button" aria-pressed={mode==="simple"} onClick={()=>setMode("simple")} className={button}>{t("简略行程","Simple View")}</button>
      <button type="button" aria-pressed={mode==="detailed"} onClick={()=>setMode("detailed")} className={button}>{t("详细行程","Detailed View")}</button>
      <button type="button" onClick={()=>setExpanded(days.map(d=>d.day))} className={button}>{t("全部展开","Expand All")}</button>
      <button type="button" onClick={()=>setExpanded([])} className={button}>{t("全部折叠","Collapse All")}</button>
    </div>
    {!isZh && <p className="mb-5 text-sm text-[#62625d]">Daily route names and operational notes below are quoted from the original Chinese itinerary; complete English details are pending.</p>}
    <div className="space-y-3">{days.map(day=>{
      const open=expanded.includes(day.day),transport=dayTransportNotes(day);
      return <article key={day.day} className="overflow-hidden rounded-2xl border border-[#262626]/10 bg-white">
        <h3><button id={`trip-day-${day.day}-trigger`} type="button" aria-expanded={open} aria-controls={`trip-day-${day.day}-content`} onClick={()=>setExpanded(current=>nextExpandedDays(current,day.day))} className="flex w-full items-start justify-between gap-4 p-5 text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#087d70]">
          <span><span className="block text-xs font-medium text-[#087d70]">{t("第", "Day ")}{String(day.day).padStart(2,"0")}{isZh ? "天" : ""}</span><span lang="zh" className="mt-2 block text-base font-medium leading-relaxed">{day.titleCN}</span></span><span aria-hidden="true" className="text-xl">{open ? "−" : "+"}</span>
        </button></h3>
        <div id={`trip-day-${day.day}-content`} role="region" aria-labelledby={`trip-day-${day.day}-trigger`} hidden={!open} className="space-y-4 border-t border-[#262626]/10 p-5 text-sm leading-relaxed text-[#62625d]">
          {mode==="simple" ? <>
            <p>{t("城市、景点与体验以当日标题所列原行程为准。切换详细行程可查看完整说明。","The original day title lists the route, sights and experiences. Switch to Detailed View for the complete notes.")}</p>
            {transport.length>0 && <div><h4 className="font-medium text-[#262626]">{t("交通原文摘要","Transport · source excerpts")}</h4>{transport.map((line,i)=><p lang="zh" className="mt-2" key={i}>{publicTripText(line,isZh)}</p>)}</div>}
          </> : <>
            {!isZh && day.descriptionEN && <p>{publicTripText(day.descriptionEN,isZh)}</p>}
            <p lang="zh" className="whitespace-pre-line">{publicTripText(day.descriptionCN,isZh)}</p>
            <dl className="grid gap-4 sm:grid-cols-2">{day.mealsCN && <div><dt className="font-medium text-[#262626]">{t("餐饮安排","Meals · source notes")}</dt><dd lang="zh">{publicTripText(day.mealsCN,isZh)}</dd></div>}{day.lodgingCN && <div><dt className="font-medium text-[#262626]">{t("住宿安排","Accommodation · source notes")}</dt><dd lang="zh">{publicTripText(day.lodgingCN,isZh)}</dd></div>}</dl>
          </>}
        </div>
      </article>;
    })}</div>
  </div>;
}
