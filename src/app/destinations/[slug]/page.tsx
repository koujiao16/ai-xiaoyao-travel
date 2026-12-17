import { pageMetadata } from "@/lib/marketing-seo";
import { DestinationEditorialPage } from "@/components/destinations/editorial/DestinationEditorialPage";
import { getNortheastEditorial } from "@/lib/northeast-editorial";
import { getHenanEditorial } from "@/lib/henan-editorial";
import { getShaanxiEditorial } from "@/lib/shaanxi-editorial";
import { notFound } from "next/navigation";
import {
  DestinationDetailPageContent,
  getDestinationDetailPageContent,
} from "@/components/destinations/DestinationDetailPageContent";
import { destinationSlugs } from "@/lib/destination-detail-content";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return destinationSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const destination = destinationSlugs.find(value => value === slug);
  return destination ? pageMetadata(`/destinations/${destination}`, "en") : {};
}

export default async function DestinationPage({ params }: Props) {
  const { slug } = await params;
  if (slug === "shaanxi") return <DestinationEditorialPage locale="en" data={getShaanxiEditorial("en")} />;
  if (slug === "henan") return <DestinationEditorialPage locale="en" data={getHenanEditorial("en")} />;
  if (slug === "northeast") return <DestinationEditorialPage locale="en" data={getNortheastEditorial("en")} />;
  const content = getDestinationDetailPageContent(slug, "en");
  if (!content) return notFound();

  return <DestinationDetailPageContent locale="en" content={content} />;
}
