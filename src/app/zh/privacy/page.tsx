import { PrivacyPage } from "@/components/newsletter/PrivacyPage";
import { pageMetadata } from "@/lib/marketing-seo";

export const metadata = pageMetadata("/privacy", "zh");

export default function Page() { return <PrivacyPage locale="zh" />; }
