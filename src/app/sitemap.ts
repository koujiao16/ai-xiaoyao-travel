import type { MetadataRoute } from "next";
import { getAllProducts } from "@/data/products";
import { languageUrls, publicPages, siteOrigin } from "@/lib/marketing-seo";
import { localePath } from "@/lib/locale-paths";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [...Object.keys(publicPages), ...getAllProducts().filter(product => !product.listingOnly).map(product => `/products/${product.id}`)];
  return paths.flatMap(path => {
    const languages = languageUrls(path, path !== "/xian-food-map");
    return (languages ? ["en", "zh"] as const : ["en"] as const).map(locale => ({
      url: siteOrigin + localePath(path, locale),
      ...(languages && { alternates: { languages } }),
    }));
  });
}
