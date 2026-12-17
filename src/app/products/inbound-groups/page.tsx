import { pageMetadata } from "@/lib/marketing-seo";
import { InboundGroupsPageContent } from "@/components/products/InboundGroupsPageContent";


export const metadata = pageMetadata("/products/inbound-groups", "en");

export default function InboundGroupsPage() {
  return <InboundGroupsPageContent locale="en" />;
}
