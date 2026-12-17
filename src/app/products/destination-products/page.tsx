import { pageMetadata } from "@/lib/marketing-seo";
import { DestinationProductsPageContent } from "@/components/products/DestinationProductsPageContent";


export const metadata = pageMetadata("/products/destination-products", "en");

export default function DestinationProductsPage() {
  return <DestinationProductsPageContent locale="en" />;
}
