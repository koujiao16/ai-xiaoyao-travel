import Image from "next/image";
import Link from "next/link";
import { IconArrowRight } from "@/components/ui/Icons";
import styles from "./HomeShowcase.module.css";
import type { SiteLocale } from "@/lib/locale-paths";

const details = {
  northeast: { en: ["Mountains · Forests · Snow", "From the grandeur of Changbai Mountain to Harbin's ice and snow experiences."], zh: ["山川 · 森林 · 冰雪", "从长白山的壮阔风光到哈尔滨的冰雪体验。"] },
  shaanxi: { en: ["Ancient Capitals · Heritage · Culture", "Explore Xi'an, Qin and Tang civilization, and a rich historical heritage."], zh: ["古都 · 遗产 · 文化", "探索西安古都、秦唐文明与深厚的历史遗产。"] },
  henan: { en: ["Longmen Grottoes · Shaolin · History", "Discover ancient Luoyang and the heritage of Central China."], zh: ["龙门石窟 · 少林 · 历史", "走进洛阳古都，感受中原文明的历史底蕴。"] },
};

export function DestinationShowcaseCard({ title, href, imageSrc, imageAlt, locale }: {
  title: string; subtitle: string; href: string; imageSrc: string; imageAlt: string; locale: SiteLocale;
}) {
  const key = href.split("/").pop() as keyof typeof details;
  const [keywords, description] = details[key][locale];
  return <Link href={href} className={`${styles.card} ${styles.destination} block min-w-0 snap-start rounded-[26px] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#087d70]`}>
    <div className="relative aspect-[4/5] overflow-hidden rounded-[26px] bg-[#e9e8e2] text-white">
      <Image src={imageSrc} alt={imageAlt} fill unoptimized className={`${styles.photo} object-cover object-center`} sizes="(min-width: 1152px) 350px, (min-width: 1024px) 30vw, (min-width: 640px) 65vw, 85vw" />
      <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(to_top,rgba(10,24,25,0.92)_0%,rgba(10,24,25,0.7)_32%,rgba(10,24,25,0.2)_62%,transparent_82%)]" />
      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
        <div className="flex flex-wrap gap-1.5">{keywords.split(" · ").map(tag => <span key={tag} className="rounded-full border border-white/30 bg-white/10 px-2.5 py-1 text-[10px] leading-snug">{tag}</span>)}</div>
        <h3 className={`${styles.title} mt-3 text-xl font-medium leading-tight tracking-tight sm:text-[1.75rem]`}>{title}</h3>
        <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-white/90 sm:text-sm">{description}</p>
        <div className={`${styles.action} mt-4 flex items-center justify-between gap-3 border-t pt-3 text-xs font-medium`}><span>{locale === "zh" ? "探索目的地" : "Explore Destination"}</span><span className={`${styles.arrow} inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full`} aria-hidden="true"><IconArrowRight className="h-4 w-4" /></span></div>
      </div>
    </div>
  </Link>;
}
