import { pageMetadata } from "@/lib/marketing-seo";
import { StudyToursPageContent } from "@/components/products/StudyToursPageContent";


export const metadata = pageMetadata("/products/study-tours", "en");

export default function StudyToursPage() {
  return <StudyToursPageContent locale="en" />;
}
