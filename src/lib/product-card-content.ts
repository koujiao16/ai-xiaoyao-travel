import { getProductCategory, getProductDuration, getProductRoute, getProductTags, getProductTitle, type Product } from "@/data/products";
import { localePath, type SiteLocale } from "./locale-paths";

export function getProductCardContent(product: Product, locale: SiteLocale) {
  const zh = locale === "zh";
  const verified = product.id === "shaanxi-henan-heritage-8d"
    ? zh ? [
      "从秦始皇兵马俑到龙门石窟，一次旅程探索陕西与河南的历史文化。",
      "走进雨岔大峡谷、靖边波浪谷与陕西侧壶口瀑布，感受陕北的自然风貌。",
    ] : [
      "Explore the heritage of Shaanxi and Henan in one journey, from the Terracotta Army to the Longmen Grottoes.",
      "Discover northern Shaanxi’s landscapes at Yucha Grand Canyon, Jingbian Wave Valley and the Shaanxi side of Hukou Waterfall.",
    ] : [...new Set(product.highlights.map(item => (zh ? item.descriptionCN : item.descriptionEN).trim()).filter(Boolean))].slice(0, 2);

  return {
    id: product.id,
    title: getProductTitle(product, locale),
    duration: getProductDuration(product, locale),
    category: getProductCategory(product, locale),
    description: getProductRoute(product, locale),
    tags: getProductTags(product, locale).slice(0, 3),
    image: product.coverImage,
    href: localePath(`/products/${product.id}`, locale),
    highlights: verified.length === 2 ? verified : [],
  };
}

export type ProductCardContent = ReturnType<typeof getProductCardContent>;
