import { pageMetadata } from "@/lib/marketing-seo";
import { HomePageContent } from "@/components/home/HomePageContent";
import { homeContentZh } from "@/lib/home-content";

export const metadata = pageMetadata("/", "zh");

export default function ChineseHomePage() {
  return <HomePageContent content={homeContentZh} locale="zh" />;
}
