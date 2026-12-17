import { BreadcrumbData } from "@/components/site/StructuredData";
import { marketingMetadata } from "@/lib/marketing-seo";
import { notFound } from "next/navigation";
import { ProductDetailPageContent } from "@/components/products/ProductDetailPageContent";
import {
  getProductById,
  getProductRoute,
  getProductTitle,
  PRODUCT_IDS,
} from "@/data/products";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return PRODUCT_IDS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const product = getProductById(slug);
  if (!product) return { title: "Product" };
  const title = getProductTitle(product, "en");
  return marketingMetadata(`/products/${slug}`, "en", title, `${title} · ${getProductRoute(product, "en")}`);
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const product = getProductById(slug);
  if (!product) return notFound();

  return <>
    <BreadcrumbData locale="en" trail={[["Programs", "/products"], [getProductTitle(product, "en"), `/products/${slug}`]]} />
    <ProductDetailPageContent product={product} locale="en" />
  </>;
}
