import { pageMetadata } from "@/lib/marketing-seo";
import { SpecialInterestTravelPageContent } from "@/components/products/SpecialInterestTravelPageContent";


export const metadata = pageMetadata("/products/special-interest-travel", "en");

export default function SpecialInterestTravelPage() {
  return <SpecialInterestTravelPageContent locale="en" />;
}
