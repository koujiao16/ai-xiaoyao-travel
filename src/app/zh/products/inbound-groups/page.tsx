import { pageMetadata } from "@/lib/marketing-seo";
import { InboundGroupsPageContent } from "@/components/products/InboundGroupsPageContent";


export const metadata = pageMetadata("/products/inbound-groups", "zh");

export default function ZhInboundGroupsPage() {
  return <InboundGroupsPageContent locale="zh" />;
}
