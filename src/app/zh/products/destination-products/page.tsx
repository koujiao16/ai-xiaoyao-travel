import { pageMetadata } from "@/lib/marketing-seo";
import { DestinationProductsPageContent } from "@/components/products/DestinationProductsPageContent";


export const metadata = pageMetadata("/products/destination-products", "zh");

export default function ZhDestinationProductsPage() {
  return <DestinationProductsPageContent locale="zh" />;
}
