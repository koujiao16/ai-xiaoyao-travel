import { pageMetadata } from "@/lib/marketing-seo";
import { CorporateMicePageContent } from "@/components/products/CorporateMicePageContent";


export const metadata = pageMetadata("/products/corporate-mice", "en");

export default function CorporateMicePage() {
  return <CorporateMicePageContent locale="en" />;
}
