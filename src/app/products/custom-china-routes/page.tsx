import { pageMetadata } from "@/lib/marketing-seo";
import { CustomChinaRoutesPageContent } from "@/components/products/CustomChinaRoutesPageContent";


export const metadata = pageMetadata("/products/custom-china-routes", "en");

export default function CustomChinaRoutesPage() {
  return <CustomChinaRoutesPageContent locale="en" />;
}
