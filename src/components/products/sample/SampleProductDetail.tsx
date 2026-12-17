import { proposalHref } from "@/lib/public-links";
import rhythm from "@/components/site/MarketingRhythm.module.css";
import { existsSync } from "node:fs";
import path from "node:path";
import { DetailedItinerary } from "./DetailedItinerary";
import { TripSupplementalContent } from "./TripSupplementalContent";
import { publicTripText } from "@/lib/trip-itinerary";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { getProductDuration, getProductGroupSize, getProductRoute, getProductTitle, type Product } from "@/data/products";
import { localePath, type SiteLocale } from "@/lib/locale-paths";
import { TripGallery } from "./TripGallery";
import { TripInquiry } from "./TripInquiry";

export const SAMPLE_PRODUCT_ID = "heiji-summer-corridor-6d";

export function SampleProductDetail({ product, locale }: { product: Product; locale: SiteLocale }) {
  const isZh = locale === "zh";
  const title = getProductTitle(product, locale);
  const t = (zh: string, en: string) => isZh ? zh : en;
  // Cover already assigned to this product + a local photo of its confirmed Day 3 sight.
  const photos = [
    { src: product.coverImage, alt: t("原产品封面：黑吉避暑走廊", "Existing product cover: Heilongjiang–Jilin summer corridor") },
    { src: "/images/attractions/ne-changbai-north.webp", alt: t("行程第三天：长白山北景区", "Day 3: Changbai Mountain North Scenic Area") },
  ];
  const tabs = [["overview",t("概览","Overview")],["itinerary",t("每日行程","Itinerary")],["included",t("包含与不含","What's Included")],["hotels-dining",t("住宿与餐饮","Hotels & Dining")],["service-quality",t("服务标准","Service Quality")]];
  const publicInclusion = (text: string) => publicTripText(text, isZh);
  const canDownload = product.pdfFile.startsWith("/resources/") && product.pdfFile.endsWith(".pdf") && existsSync(path.join(process.cwd(), "public", product.pdfFile));
  const sourceInclusions = product.included.cn;
  const serviceCategories = [
    { zh: "住宿", en: "Accommodation", prefix: "住宿：" },
    { zh: "餐饮", en: "Meals", prefix: "用餐：" },
    { zh: "交通", en: "Transportation", prefix: "交通：" },
  ].map(category => ({ ...category, lines: sourceInclusions.filter(line=>line.startsWith(category.prefix)) })).filter(category=>category.lines.length);
  return <main className="bg-[#F7F7F4] pb-24 text-[#262626] lg:pb-16" style={{ colorScheme: "light" }}>
    <Container className="py-8 sm:py-12">
      <Link href={localePath("/products",locale)} className="text-sm text-[#087d70] underline underline-offset-4">{t("返回产品列表","Back to products")}</Link>
      <div className="mt-7 grid items-start gap-8 lg:grid-cols-[minmax(0,1.85fr)_minmax(0,1fr)] lg:gap-10">
        <div className={`${rhythm.stack} ${rhythm.inset} min-w-0`}>
          <p className="text-xs font-medium tracking-widest text-[#087d70]">{t(product.categoryCN,"Northeast Multi-Destination")} · {getProductDuration(product,locale)}</p>
          <h1 className="mt-4 text-3xl font-medium leading-tight tracking-tight sm:text-4xl lg:text-5xl">{title}</h1>
          <p className="mt-4 text-base leading-relaxed text-[#62625d]">{getProductRoute(product,locale)}</p>
          <div className="my-5 flex flex-wrap gap-2 text-xs">{product.tags.map(tag=><span key={tag.en} className="rounded-full bg-white px-3 py-2">{isZh ? tag.cn : tag.en}</span>)}</div>
          <TripGallery photos={photos} isZh={isZh} />
          <nav aria-label={t("产品内容导航","Product content navigation")} className="sticky top-16 z-20 mt-8 flex gap-5 overflow-x-auto border-y border-[#262626]/10 bg-[#F7F7F4]/95 py-4 text-sm">
            {tabs.map(([id,label])=><a href={`#${id}`} key={id} className="shrink-0 rounded-sm py-1 hover:text-[#087d70] focus-visible:outline focus-visible:outline-2">{label}</a>)}
          </nav>
          <section id="overview" className={`${rhythm.module} scroll-mt-40`}>
            <h2 className="text-2xl font-medium">{t("线路概览","Overview")}</h2>
            <p className="mt-4 font-medium">{title}</p>
            <p className="mt-3 text-sm leading-relaxed text-[#62625d]">{getProductDuration(product,locale)} · {getProductGroupSize(product,locale)}</p>
            <p className="mt-3 text-sm leading-relaxed text-[#62625d]">{getProductRoute(product,locale)}</p>
            {sourceInclusions.filter(line=>line.startsWith("交通：")).map(line=><p key={line} lang="zh" className="mt-3 text-sm leading-relaxed text-[#62625d]">{publicInclusion(line)}</p>)}
            {!isZh && <p className="mt-4 rounded-xl bg-white p-4 text-sm text-[#62625d]">English operational details are not yet complete in the existing catalogue. Original Chinese notes are preserved below for reference; final arrangements require confirmation.</p>}
            <div className="mt-6 grid gap-4 sm:grid-cols-2">{product.highlights.map(item=><article key={item.titleCN} className="rounded-2xl bg-white p-5"><h3 className="font-medium">{isZh ? item.titleCN : item.titleEN}</h3><p className="mt-2 text-sm leading-relaxed text-[#62625d]">{isZh ? item.descriptionCN : item.descriptionEN}</p></article>)}</div>
          </section>
          <section id="itinerary" className={`${rhythm.module} scroll-mt-40`}>
            <div className="flex flex-wrap items-center justify-between gap-4"><h2 className="text-2xl font-medium">{t("每日行程","Itinerary")}</h2>{canDownload && <a href={product.pdfFile} target="_blank" rel="noopener noreferrer" className="rounded-full border border-[#087d70] px-4 py-2 text-sm text-[#087d70]">{t("下载中文原版行程 PDF","Download itinerary · Chinese PDF")}</a>}</div>
            <DetailedItinerary days={product.itinerary.map(day => ({ ...day, descriptionCN: publicInclusion(day.descriptionCN), descriptionEN: publicInclusion(day.descriptionEN) }))} isZh={isZh} />
          </section>
          <section id="included" className={`${rhythm.module} scroll-mt-40`}><h2 className="text-2xl font-medium">{t("费用包含与不含","What's Included")}</h2>
            <div className="mt-6 grid gap-6">{[[t("费用包含","Included"),isZh ? product.included.cn : product.included.en],[t("费用不含","Not included"),isZh ? product.excluded.cn : product.excluded.en]].map(([heading,lines])=><article key={heading as string} className="rounded-2xl bg-white p-5"><h3 className="font-medium">{heading}</h3><ul className="mt-3 list-disc space-y-3 pl-5 text-sm leading-relaxed text-[#62625d]">{(lines as string[]).map((line,i)=><li key={i}>{publicInclusion(line)}</li>)}</ul></article>)}</div>
          </section>
          <section id="hotels-dining" className={`${rhythm.module} scroll-mt-40`}>
            <h2 className="text-2xl font-medium">{t("住宿、餐饮与交通","Hotels, Meals & Transportation")}</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#62625d]">{t("原资料中的酒店等级为可选方案，不代表已确定具体酒店。部分餐饮原文以省略号结束，完整标准需询盘确认。","Hotel tiers in the source are options, not confirmed hotel names. The source meal specification is truncated; complete arrangements need confirmation.")}</p>
            <div className="mt-5 space-y-4">{serviceCategories.map(category=><article key={category.prefix} className="rounded-2xl bg-white p-5"><h3 className="font-medium">{isZh ? category.zh : category.en}</h3>{category.lines.map(line=><p key={line} lang="zh" className="mt-3 text-sm leading-relaxed text-[#62625d]">{publicInclusion(line)}</p>)}</article>)}</div>
            <div className="mt-5 grid gap-3">{product.itinerary.map(day=><div key={day.day} className="rounded-xl bg-white p-4 text-sm leading-relaxed"><h3 className="font-medium">{t(`第${day.day}天`,`Day ${day.day}`)}</h3>{day.lodgingCN && <p lang="zh" className="mt-1 text-[#62625d]">{day.lodgingCN}</p>}{day.mealsCN && <p lang="zh" className="mt-1 text-[#62625d]">{day.mealsCN}</p>}</div>)}</div>
          </section>
          <section id="service-quality" className={`${rhythm.module} scroll-mt-40`}><h2 className="text-2xl font-medium">{t("逍遥服务标准","The Xiaoyao Standard")}</h2>
            <p className="mt-3 text-sm leading-relaxed text-[#62625d]">{t("以下为既有产品库的通用品质说明，不等于本次团队已确认的合同承诺。实际服务配置以双方确认方案为准。","The following catalogue quality guidance is not a confirmed contract promise for your group. Actual service configuration requires mutual confirmation.")}</p>
            <div className="mt-5 rounded-2xl border border-[#087d70]/20 p-5 text-sm leading-relaxed"><h3 className="font-medium">{t("需进一步确认的运营流程","Operational processes to confirm")}</h3><ul className="mt-3 list-disc space-y-2 pl-5 text-[#62625d]">{[
              t("车辆规范已在费用包含中列明；随车用品具体清单尚无资料。","Vehicle requirements appear in inclusions; an onboard supplies checklist has not been provided."),
              t("酒店预核查与客房检查的流程、记录尚待提供。","Hotel pre-check and room inspection procedures and records are pending."),
              t("景区、餐饮和团队接待的具体预约及协调清单需逐团确认。","Attraction, meal and group reception booking and coordination details need group-specific confirmation."),
              t("行后质量回访的流程和执行记录尚待提供。","Post-trip quality follow-up procedures and records are pending.")
            ].map(line=><li key={line}>{line}</li>)}</ul></div><div className="mt-6 grid gap-4">{product.qualityCommitment.map(item=><article key={item.titleEN} className="rounded-2xl bg-white p-5"><h3 className="font-medium">{isZh ? item.titleCN : item.titleEN}</h3><p className="mt-2 text-sm leading-relaxed text-[#62625d]">{isZh ? item.descriptionCN : item.descriptionEN}</p></article>)}</div></section>
          <TripSupplementalContent isZh={isZh} />
        </div>
        <TripInquiry title={title} isZh={isZh} contactHref={proposalHref(locale)} />
      </div>
    </Container>
  </main>;
}
