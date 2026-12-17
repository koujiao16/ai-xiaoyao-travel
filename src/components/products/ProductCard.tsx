import type { Product } from "@/data/products";
import type { SiteLocale } from "@/lib/locale-paths";
import { getProductCardContent } from "@/lib/product-card-content";
import { publicFileExists } from "@/lib/public-file-exists";
import { ProductShowcaseCard } from "./ProductShowcaseCard";

export function ProductCard({ product, locale, imagePosition = "center" }: {
  product: Product;
  locale: SiteLocale;
  imagePosition?: "top" | "center" | "bottom";
}) {
  const pdf = product.pdfFile;
  const pdfHref = pdf && (pdf.startsWith("https://") || (pdf.startsWith("/") && publicFileExists(pdf))) ? pdf : undefined;
  return <ProductShowcaseCard item={getProductCardContent(product, locale)} isZh={locale === "zh"}
    position={`center ${imagePosition}`} pdfHref={pdfHref} />;
}
