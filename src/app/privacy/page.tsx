import { PrivacyPage } from "@/components/newsletter/PrivacyPage";
import { pageMetadata } from "@/lib/marketing-seo";

export const metadata = pageMetadata("/privacy", "en");

export default function Page() { return <PrivacyPage locale="en" />; }
