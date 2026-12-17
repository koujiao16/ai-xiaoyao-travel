import { pageMetadata } from "@/lib/marketing-seo";
import { ImageAttributionsPageContent } from "@/components/site/ImageAttributionsPageContent";


export const metadata = pageMetadata("/image-attributions", "zh");

export default function ZhImageAttributionsPage() {
  return <ImageAttributionsPageContent locale="zh" />;
}
