import { pageMetadata } from "@/lib/marketing-seo";
import { DestinationEditorialPage } from "@/components/destinations/editorial/DestinationEditorialPage";
import { getNortheastEditorial } from "@/lib/northeast-editorial";
import { getHenanEditorial } from "@/lib/henan-editorial";
import { getShaanxiEditorial } from "@/lib/shaanxi-editorial";
import { notFound } from "next/navigation";
import { DestinationDetailPageContent } from "@/components/destinations/DestinationDetailPageContent";
import {
  destinationSlugs,
  getDestinationDetail,
} from "@/lib/destination-detail-content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return destinationSlugs.map((slug) => ({ slug }));
}


export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const destination = destinationSlugs.find(value => value === slug);
  return destination ? pageMetadata(`/destinations/${destination}`, "zh") : {};
}

export default async function ZhDestinationSlugPage({ params }: Props) {
  const { slug } = await params;
  if (slug === "shaanxi") return <DestinationEditorialPage locale="zh" data={getShaanxiEditorial("zh")} />;
  if (slug === "henan") return <DestinationEditorialPage locale="zh" data={getHenanEditorial("zh")} />;
  if (slug === "northeast") return <DestinationEditorialPage locale="zh" data={getNortheastEditorial("zh")} />;
  const content = getDestinationDetail(slug, "zh");
  if (!content) return notFound();

  return <DestinationDetailPageContent locale="zh" content={content} />;
}
