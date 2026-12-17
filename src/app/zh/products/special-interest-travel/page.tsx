import { pageMetadata } from "@/lib/marketing-seo";
import { SpecialInterestTravelPageContent } from "@/components/products/SpecialInterestTravelPageContent";


export const metadata = pageMetadata("/products/special-interest-travel", "zh");

export default function ZhSpecialInterestTravelPage() {
  return <SpecialInterestTravelPageContent locale="zh" />;
}
