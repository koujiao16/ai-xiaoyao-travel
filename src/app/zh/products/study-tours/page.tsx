import { pageMetadata } from "@/lib/marketing-seo";
import { StudyToursPageContent } from "@/components/products/StudyToursPageContent";


export const metadata = pageMetadata("/products/study-tours", "zh");

export default function ZhStudyToursPage() {
  return <StudyToursPageContent locale="zh" />;
}
