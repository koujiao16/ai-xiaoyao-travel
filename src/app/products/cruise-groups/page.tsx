import { pageMetadata } from "@/lib/marketing-seo";
import { CruiseGroupsPageContent } from "@/components/products/CruiseGroupsPageContent";


export const metadata = pageMetadata("/products/cruise-groups", "en");

export default function CruiseGroupsPage() {
  return <CruiseGroupsPageContent locale="en" />;
}
