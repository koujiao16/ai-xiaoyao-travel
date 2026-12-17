"use client";
import rhythm from "@/components/site/MarketingRhythm.module.css";
import Image from "next/image";
import { useState } from "react";
import { heritageAttractionMapping } from "@/data/heritage-attraction-mapping";
import { selectDayPhotos } from "@/lib/public-attractions/types";
import { ScenicPhoto, usePublicAttractionPhotos } from "./PublicAttractionPhotos";
import { heritageDays } from "@/data/overseas-products";
import { heritageExperienceEnglish, heritageMealEnglish, toggleHeritageDay } from "./heritage-editorial";
import styles from "./HeritageTimeline.module.css";

export function HeritageTimeline({isZh}:{isZh:boolean}) {
 const photos=usePublicAttractionPhotos();
 const [mode,setMode]=useState<"simple"|"detailed">("detailed"),[expanded,setExpanded]=useState<number[]>([1]),[visited,setVisited]=useState<number[]>([1]);
 const t=(cn:string,en:string)=>isZh?cn:en;
 function toggle(day:number){setVisited(v=>v.includes(day)?v:[...v,day]);setExpanded(v=>toggleHeritageDay(v,day));}
 const control=`${styles.modeButton} rounded-full px-4 py-2 text-xs font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#087d70] sm:text-sm`;
 return <div className={rhythm.body}>
  <div className="mb-9 flex flex-wrap items-center gap-2" role="group" aria-label={t("行程阅读模式","Itinerary reading mode")}>
   <div className="flex rounded-full border border-[#dfe4dc] bg-white p-1"><button type="button" aria-pressed={mode==="simple"} onClick={()=>setMode("simple")} className={control}>{t("简略行程","Simple View")}</button><button type="button" aria-pressed={mode==="detailed"} onClick={()=>setMode("detailed")} className={control}>{t("详细行程","Detailed View")}</button></div>
   <button type="button" onClick={()=>{const all=heritageDays.map(d=>d.day);setVisited(all);setExpanded(all);}} className={control}>{t("全部展开","Expand All")}</button><button type="button" onClick={()=>setExpanded([])} className={control}>{t("全部折叠","Collapse All")}</button>
  </div>
  <div className={styles.timeline}>{heritageDays.map(d=>{
   const open=expanded.includes(d.day),experiences=isZh?d.included:heritageExperienceEnglish[d.day-1],meals=isZh?d.meals:heritageMealEnglish[d.day-1];
   const scenic=selectDayPhotos(heritageAttractionMapping[d.day],photos);
   return <article id={`heritage-day-${d.day}`} key={d.day} className={styles.day}>
    <span aria-hidden="true" className={styles.node}>{String(d.day).padStart(2,"0")}</span>
    <div className={styles.card}>
     <h3><button id={`heritage-day-${d.day}-trigger`} type="button" aria-expanded={open} aria-controls={`heritage-day-${d.day}-panel`} onClick={()=>toggle(d.day)} className={styles.header}>
      <span className="min-w-0"><span className={styles.dayLabel}>DAY {String(d.day).padStart(2,"0")}</span><span className={styles.route}>{isZh?d.route:d.routeEN}</span><span className={styles.intro}>{experiences.join(" · ")}</span></span><span aria-hidden className={styles.toggle}>{open?"−":"+"}</span>
     </button></h3>
     <div id={`heritage-day-${d.day}-panel`} role="region" aria-labelledby={`heritage-day-${d.day}-trigger`} aria-hidden={!open} inert={!open} className={styles.panel} data-open={open}>
      <div className={styles.panelInner}>{visited.includes(d.day)&&<div className={styles.content}>
       {mode==="simple"?<p className="border-t border-[#e5ebe5] pt-4 text-sm leading-7 text-[var(--trip-muted)]">{experiences.join(" · ")}</p>:<>
        {scenic.length>0&&<div className={styles.photos} data-count={scenic.length}>{scenic.map(photo=><ScenicPhoto key={photo.id} photo={photo} isZh={isZh} sizes={scenic.length>1?"(min-width:1280px) 360px, (min-width:640px) 34vw, 80vw":"(min-width:1280px) 760px, (min-width:640px) 65vw, 80vw"}/>)}</div>}
        <p className={styles.description}>{isZh?d.summary:d.summaryEN}</p>
        <ul className={styles.experiences}>{experiences.map(item=><li key={item}>{item}</li>)}</ul>
        <div className={styles.practical}>
         <dl className={styles.meals}>{meals.map((meal,i)=><div key={i}><dt>{(isZh?["早餐","午餐","晚餐"]:["BREAKFAST","LUNCH","DINNER"])[i]}</dt><dd>{meal==="未列明"?t("原资料未列明","Not specified in source"):meal}</dd></div>)}</dl>
         {d.photos.filter(src=>src.includes("/meal-")).map(src=><figure key={src} className={styles.dining}><div className={styles.diningImage}><Image src={src} alt={t("原资料特色餐示意","Brochure dining illustration")} fill sizes="124px" className="object-cover"/></div><figcaption>{t("特色餐示意，具体安排以确认方案为准。","Dining illustration; subject to the agreed programme.")}</figcaption></figure>)}
         <div className={styles.hotel} data-photo={Boolean(d.hotelImage)}><div><p className={styles.smallLabel}>{t("当晚住宿","OVERNIGHT STAY")}</p><p className={styles.hotelName}>{isZh?d.hotel:d.hotelEN}</p>{d.hotelImage&&<p className={styles.hotelNote}>{t("酒店／同级 · 原资料图片示意，非确认酒店或房型。","Or equivalent · brochure illustration, not a confirmed property or room type.")}</p>}</div>{d.hotelImage&&<div className={styles.hotelImage}><Image src={d.hotelImage} alt={isZh?d.hotel:d.hotelEN} fill sizes="(min-width:640px) 174px, 260px" className="object-cover"/></div>}</div>
        </div>
       </>}
      </div>}</div>
     </div>
    </div>
   </article>;
  })}</div>
 </div>;
}
