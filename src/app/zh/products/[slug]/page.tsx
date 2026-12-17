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
  if (!product) return { title: "产品详情" };
  const title = getProductTitle(product, "zh");
  return marketingMetadata(`/products/${slug}`, "zh", title, `${title} · ${getProductRoute(product, "zh")}`);
}

export default async function ZhProductDetailPage({ params }: Props) {
  const { slug } = await params;
  const product = getProductById(slug);
  if (!product) return notFound();

  return <>
    <BreadcrumbData locale="zh" trail={[["旅行项目", "/products"], [getProductTitle(product, "zh"), `/products/${slug}`]]} />
    <ProductDetailPageContent product={product} locale="zh" />
  </>;
}
