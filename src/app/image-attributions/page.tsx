import { pageMetadata } from "@/lib/marketing-seo";
import { ImageAttributionsPageContent } from "@/components/site/ImageAttributionsPageContent";


export const metadata = pageMetadata("/image-attributions", "en");

export default function ImageAttributionsPage() {
  return <ImageAttributionsPageContent locale="en" />;
}
