import { pageMetadata } from "@/lib/marketing-seo";
import { CruiseGroupsPageContent } from "@/components/products/CruiseGroupsPageContent";


export const metadata = pageMetadata("/products/cruise-groups", "zh");

export default function ZhCruiseGroupsPage() {
  return <CruiseGroupsPageContent locale="zh" />;
}
