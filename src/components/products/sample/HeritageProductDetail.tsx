import { proposalHref } from "@/lib/public-links";
import rhythm from "@/components/site/MarketingRhythm.module.css";
import Image from "next/image";
import Link from "next/link";
import { heritageProduct } from "@/data/overseas-products";
import { localePath, type SiteLocale } from "@/lib/locale-paths";
import { HeritageRouteMap } from "./HeritageRouteMap";
import { HeritageScenicGallery, PublicAttractionPhotos } from "../heritage/PublicAttractionPhotos";
import { HeritageTimeline } from "../heritage/HeritageTimeline";
import { HeritageInquiry } from "../heritage/HeritageInquiry";
import { HeritageSectionNav } from "../heritage/HeritageSectionNav";
import { HeritageFees, HeritageFleet, HeritageGuide } from "./HeritageServices";
import styles from "../heritage/HeritageProduct.module.css";

const productSections = [
 { id: "trip-overview", zh: "概述", en: "Overview" },
 { id: "daily-program", zh: "行程安排", en: "Itinerary" },
 { id: "trip-services", zh: "费用包含", en: "What’s included" },
 { id: "hotel-dining-notes", zh: "酒店", en: "Hotels" },
 { id: "trip-fleet", zh: "交通车辆", en: "Transport" },
 { id: "trip-dining", zh: "餐饮", en: "Dining" },
 { id: "heritage-standard", zh: "导游服务", en: "Guide services" },
] as const;

export function HeritageProductDetail({locale}:{locale:SiteLocale}){
 const zh=locale==="zh",p=heritageProduct,t=(cn:string,en:string)=>zh?cn:en;
 const photos=[
  {src:"/images/products/shaanxi-henan/hotel-xian.jpg",alt:t("西安酒店／同级：原资料客房示意","Xi'an hotel or equivalent: room illustration from the source")},
  {src:"/images/products/shaanxi-henan/hotel-yanan.jpg",alt:t("延安酒店／同级：原资料客房示意","Yan'an hotel or equivalent: room illustration from the source")},
  {src:"/images/products/shaanxi-henan/hotel-luoyang.jpg",alt:t("洛阳酒店／同级：原资料客房示意","Luoyang hotel or equivalent: room illustration from the source")},
  {src:"/images/products/shaanxi-henan/meal-qin.jpg",alt:t("特色餐食示意：大秦小宴","Brochure dining illustration: Qin-themed banquet")},
 ];
 const heading=styles.heading;
 return <PublicAttractionPhotos><main id="heritage-editorial-page" className={`${styles.page} pb-12 lg:pb-0`} style={{colorScheme:"light"}}>
  <style>{`@media(prefers-reduced-motion:reduce){html:has(#heritage-editorial-page),#heritage-editorial-page *{scroll-behavior:auto!important;}}`}</style>
  <div className="mx-auto max-w-[1280px] px-5 pb-4 pt-3 sm:px-8">
   <HeritageSectionNav label={t("产品内容导航","Product navigation")}
    sections={productSections.map(({ id, zh: chinese, en }) => ({ id, label: t(chinese, en) }))} />
   <nav aria-label={t("面包屑导航","Breadcrumb")} className="flex flex-wrap items-center gap-2 text-[10px] text-[var(--trip-muted)]"><Link href={localePath('/',locale)} className="hover:text-[#087d70]">{t("首页","Home")}</Link><span aria-hidden>/</span><Link href={localePath('/products',locale)} className="hover:text-[#087d70]">{t("旅行项目","Journeys")}</Link><span aria-hidden>/</span><span aria-current="page">{t("陕西 · 河南","Shaanxi · Henan")}</span></nav>
   <header id="trip-overview" className="mb-8 mt-7 max-w-4xl"><p className="text-[10px] font-medium tracking-[0.16em] text-[var(--trip-green)]">{t("八天 · 双省文化联线","8 DAYS · A JOURNEY THROUGH TWO PROVINCES")}</p><h1 className="mt-3 font-[family-name:var(--font-display)] text-[30px] font-semibold leading-tight tracking-tight text-[var(--trip-title)] sm:text-[40px]">{zh?p.titleCN:p.titleEN}</h1><p className="mt-3 max-w-2xl text-sm leading-relaxed text-[var(--trip-muted)]">{t("高铁串联古都，走进秦唐与中原的文化现场，在地方风味与山河奇景之间缓缓行旅。","Ancient capitals, regional flavours and remarkable landscapes, connected by a two-province journey with high-speed rail.")}</p><div className="mt-4 flex flex-wrap gap-2">{p.tags.map(tag=><span key={tag.en} className="rounded-full border border-[var(--trip-border)] px-3 py-1.5 text-[10px] text-[var(--trip-muted)]">{zh?tag.cn:tag.en}</span>)}</div></header>
   <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_290px] xl:grid-cols-[minmax(0,1fr)_300px]">
    <div className={`${rhythm.stack} ${rhythm.inset} min-w-0`}><HeritageScenicGallery otherPhotos={photos} isZh={zh}/>
     <section className={rhythm.module}><p className="text-[10px] tracking-[0.18em] text-[var(--trip-green)]">A CLOSER LOOK</p><h2 className={`mt-3 ${heading}`}>{t("八天，读懂两省风华","Two provinces, many perspectives")}</h2><p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--trip-muted)]">{t("从兵马俑与西安古城出发，经雨岔、波浪谷与壶口瀑布，再以高铁连接洛阳、龙门石窟、少林寺与开封。行程中的特色餐与七晚酒店安排，逐日呈现于下方。","Begin with Xi'an and the Terracotta Warriors, discover Yucha, Wave Valley and Hukou Waterfall, then continue to Luoyang, Longmen Grottoes, Shaolin Temple and Kaifeng. Regional dining and seven overnight stays are detailed day by day below.")}</p><div className={`${rhythm.body} grid gap-6 border-y border-[#dfe5dd] py-6 sm:grid-cols-3`}>{[[t("山河与遗产","Landscapes & heritage"),t("雨岔、壶口、秦俑、龙门与少林","Yucha, Hukou, Terracotta Warriors, Longmen and Shaolin")],[t("地方餐桌","Regional dining"),t("陕北风味、大秦小宴与洛阳水席","Northern Shaanxi flavours, Qin-themed dining and Luoyang water banquet")],[t("高铁相连","Connected by rail"),t("陕西往返河南方向高铁，班次与车站待确认","High-speed rail between Shaanxi and Henan; trains and stations to confirm")]].map(([title,text])=><div key={title}><h3 className="text-sm font-medium text-[var(--trip-title)]">{title}</h3><p className="mt-2 text-xs leading-6 text-[var(--trip-muted)]">{text}</p></div>)}</div>
      <div className={rhythm.body}><HeritageRouteMap isZh={zh} /></div>
     </section>
     <section id="daily-program" className={rhythm.module}><p className={styles.eyebrow}>DAY BY DAY</p><h2 className={`mt-3 ${heading}`}>{t("让旅程，一天一天展开","Your journey, day by day")}</h2><p className="mt-4 text-xs leading-6 text-[var(--trip-muted)]">{t("依据原行程逐日整理；酒店保留“或同级”，餐食未注明的项目不默认包含。","Based on the original programme. Hotels remain ‘or equivalent’; unspecified meals are not assumed included.")}</p><HeritageTimeline isZh={zh}/></section>
     <HeritageFees t={t}/>
     <section id="hotel-dining-notes" className={rhythm.module} aria-labelledby="trip-hotels-title">
      <p className={styles.eyebrow}>STAY</p>
      <h2 id="trip-hotels-title" className={heading}>{t("七晚住宿安排","Seven overnight stays")}</h2>
      <p className={`${styles.intro} ${rhythm.body}`}>{t("原资料为五晚五星标准酒店及两晚国际品牌酒店，不等同于七晚国际五星。西安、延安及洛阳酒店名称保留“或同级”，最终安排须确认。","The source lists five nights at a five-star standard and two at international-brand hotels. The hotels listed for Xi’an, Yan’an and Luoyang are subject to confirmation, with equivalents possible.")}</p>
     </section>
     <HeritageFleet t={t}/>
     <section id="trip-dining" className={rhythm.module} aria-labelledby="trip-dining-title">
      <p className={styles.eyebrow}>REGIONAL FLAVOURS</p>
      <h2 id="trip-dining-title" className={heading}>{t("餐食以每日安排为准","Meals follow the daily programme")}</h2>
      <div className={`${rhythm.body} grid items-center gap-6 sm:grid-cols-[1.1fr_1fr]`}>
       <div className="relative aspect-[4/3] overflow-hidden rounded-[20px]">
        <Image src="/images/products/shaanxi-henan/meal-luoyang.jpg" alt={t("原资料洛阳水席示意","Luoyang water banquet illustration from the brochure")} fill sizes="(min-width:1024px) 400px, 90vw" className="object-cover"/>
       </div>
       <p className={styles.intro}>{t("陕北家宴、羊肉风味、大秦小宴、长安大排档、豫菜与洛阳水席各有其日。照片来自原宣传资料，具体菜品及摆盘以实际安排为准。","Regional banquets and local dishes follow their specified days. The photograph illustrates a dish from the source brochure. The actual menu and presentation may vary.")}</p>
      </div>
     </section>
     <HeritageGuide t={t}/>
     <section aria-label={t("再次询盘","Plan this journey")} className={`${rhythm.module} text-center`}><h2 className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--trip-title)]">{t("把这段旅程，变成你们的计划。","Make this journey your own.")}</h2><p className="mt-3 text-xs text-[var(--trip-muted)]">{t("告诉我们团队日期与需求，一起确认适合的方案。","Share your dates and group requirements to refine the proposal.")}</p><a href="#trip-inquiry" className="brand-primary mt-6 inline-flex rounded-full px-7 py-3 text-xs font-medium">{t("规划这段旅程","Plan this trip")}</a></section>
    </div><HeritageInquiry title={zh?p.titleCN:p.titleEN} isZh={zh} contactHref={proposalHref(locale)}/>
   </div>
  </div>
 </main></PublicAttractionPhotos>;
}
