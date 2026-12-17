import { pageMetadata } from "@/lib/marketing-seo";
import { HomePageContent } from "@/components/home/HomePageContent";
import { homeContentEn } from "@/lib/home-content";

export const metadata = pageMetadata("/", "en");

export default function HomePage() {
  return <HomePageContent content={homeContentEn} />;
}
