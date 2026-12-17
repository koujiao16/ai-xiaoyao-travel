import { pageMetadata } from "@/lib/marketing-seo";
import { CorporateMicePageContent } from "@/components/products/CorporateMicePageContent";


export const metadata = pageMetadata("/products/corporate-mice", "zh");

export default function ZhCorporateMicePage() {
  return <CorporateMicePageContent locale="zh" />;
}
