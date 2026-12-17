import { pageMetadata } from "@/lib/marketing-seo";
import { ZhProductDetailPage } from "@/components/zh/ZhProductDetailPage";
import { zhProducts } from "@/lib/zh/products";


export const metadata = pageMetadata("/products/classic-china-routes", "zh");

export default function ZhClassicChinaRoutesPage() {
  return <ZhProductDetailPage product={zhProducts["classic-china-routes"]} />;
}
