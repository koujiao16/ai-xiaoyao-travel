import { pageMetadata } from "@/lib/marketing-seo";
import { CustomChinaRoutesPageContent } from "@/components/products/CustomChinaRoutesPageContent";


export const metadata = pageMetadata("/products/custom-china-routes", "zh");

export default function ZhCustomChinaRoutesPage() {
  return <CustomChinaRoutesPageContent locale="zh" />;
}
