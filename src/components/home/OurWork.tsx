import rhythm from "@/components/site/MarketingRhythm.module.css";
import { homeWorkContent, workCaseCover, workCaseHref, workCases, type WorkCaseId } from "@/lib/home-work-content";
import type { SiteLocale } from "@/lib/locale-paths";
import { approvedCaseClips } from "@/lib/case-video-approvals";
import { SectionIcon } from "@/components/ui/SectionIcon";
import { existsSync } from "node:fs";
import path from "node:path";
import { Container } from "@/components/ui/Container";
import { OurWorkCards } from "./OurWorkCards";

export function OurWork({ locale, details = false }: { locale: SiteLocale; details?: boolean }) {
  const copy = homeWorkContent[locale];
  const items = (Object.keys(workCases) as WorkCaseId[]).map(id => {
    const item = workCases[id];
    const translated = item[locale];
    return {
      id,
      title: details ? translated.caseTitle : translated.title,
      description: translated.description,
      detail: details ? translated.detail : undefined,
      cover: workCaseCover(id),
      detailHref: details ? undefined : workCaseHref(locale, id),
      videos: item.clips.map(clip => ({
        id: clip,
        available: approvedCaseClips.has(clip) && existsSync(path.join(process.cwd(), "public/videos/our-work", `${clip}.mp4`)),
        hasPreview: !details && approvedCaseClips.has(clip) && existsSync(path.join(process.cwd(), "public/videos/our-work", `${clip}-preview.mp4`)),
      })),
    };
  });
  return <section className={`${rhythm.module} ${rhythm.distinct} bg-[#f8f5ef]`} id="our-work" aria-labelledby="our-work-heading">
    <Container>
      <div>
        <h2 id="our-work-heading" className="flex items-center gap-3 text-4xl font-medium tracking-tight text-[#182c31] sm:text-5xl"><SectionIcon theme="work" />{copy.title}</h2>
        <p className="mt-3 text-base text-[#67706b] sm:text-lg">{copy.subtitle}</p>
      </div>
      <div className={rhythm.body}><OurWorkCards items={items} isZh={locale === "zh"} /></div>
    </Container>
  </section>;
}
