import { siteOrigin } from "@/lib/marketing-seo";
import { localePath, type SiteLocale } from "@/lib/locale-paths";
import { CONTACT_EMAIL, CONTACT_WHATSAPP_DISPLAY } from "@/lib/contact";

function StructuredData({ data }: { data: Record<string, unknown> }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}

export function OrganizationData() {
  return <StructuredData data={{
    "@context": "https://schema.org",
    "@type": "TravelAgency",
    "@id": siteOrigin + "/#organization",
    name: "Ai Xiaoyao Travel",
    alternateName: "爱逍遥旅游",
    url: siteOrigin,
    logo: siteOrigin + "/images/logo-aixiaoyao.png",
    email: CONTACT_EMAIL,
    telephone: CONTACT_WHATSAPP_DISPLAY,
    areaServed: { "@type": "Country", name: "China" },
  }} />;
}

export function BreadcrumbData({ locale, trail }: { locale: SiteLocale; trail: readonly (readonly [name: string, enPath: string])[] }) {
  const items = [[locale === "zh" ? "首页" : "Home", "/"], ...trail];
  return <StructuredData data={{
    "@context": "https://schema.org", "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], index) => ({
      "@type": "ListItem", position: index + 1, name, item: siteOrigin + localePath(path, locale),
    })),
  }} />;
}
