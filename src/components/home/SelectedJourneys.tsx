import rhythm from "@/components/site/MarketingRhythm.module.css";
import { getProductCardContent } from "@/lib/product-card-content";
import { HomeSectionHeading } from "./HomeSectionHeading";
import { getProductById } from "@/data/products";
import { type SiteLocale } from "@/lib/locale-paths";
import styles from "./HomeShowcase.module.css";
import { JourneyGallery } from "./JourneyGallery";

// Homepage candidates only. All product details remain sourced from the existing catalogue.
const SELECTED_IDS = ["shaanxi-henan-heritage-8d"];

export function SelectedJourneys({ locale }: { locale: SiteLocale }) {
  const isZh = locale === "zh";
  const items = SELECTED_IDS.flatMap(id => {
    const product = getProductById(id);
    if (!product || product.listingOnly) return [];
    return [getProductCardContent(product, locale)];
  });
  return <section id="selected-journeys" aria-labelledby="selected-journeys-heading" className={`${rhythm.module} ${rhythm.distinct} bg-white text-[#262626]`}>
    <div className="mx-auto max-w-[1264px] px-5 md:px-8">
      <div className={styles.journeyHeading}><HomeSectionHeading id="selected-journeys-heading"
        title={isZh ? "中国精选联线" : "China Multi-City Journeys"}
        description={isZh ? "串联中国经典城市与自然风光，打造更丰富的旅行体验。" : "Discover China through thoughtfully designed journeys across multiple destinations."}
        eyebrow={isZh ? "CHINA MULTI-CITY JOURNEYS" : undefined} /></div>
      <div className={rhythm.body}><JourneyGallery items={items} isZh={isZh} /></div>
    </div>
  </section>;
}
