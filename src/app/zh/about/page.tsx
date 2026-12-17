import { pageMetadata } from "@/lib/marketing-seo";
import { AboutPageContent } from "@/components/about/AboutPageContent";

export const metadata = pageMetadata("/about", "zh");

export default function AboutPage() {
  return <AboutPageContent locale="zh" />;
}
