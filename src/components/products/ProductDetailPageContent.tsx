import { proposalHref } from "@/lib/public-links";
import rhythm from "@/components/site/MarketingRhythm.module.css";
import { HeritageProductDetail } from "./sample/HeritageProductDetail";
import { overseasHeritageId } from "@/data/overseas-products";
import { SampleProductDetail, SAMPLE_PRODUCT_ID } from "./sample/SampleProductDetail";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { Title } from "@/components/ui/Title";
import { ButtonLink } from "@/components/ui/Button";
import { CTABox } from "@/components/ui/CTABox";
import { IconMail, IconMessage } from "@/components/ui/Icons";
import { ItineraryAccordion } from "@/components/products/ItineraryAccordion";
import {
  getProductCategory,
  getProductDuration,
  getProductGroupSize,
  getProductRoute,
  getProductTags,
  getProductTitle,
  type Product,
} from "@/data/products";
import {
  CONTACT_EMAIL_MAILTO,
  CONTACT_WHATSAPP_URL,
} from "@/lib/contact";
import { publicFileExists } from "@/lib/public-file-exists";
import { localePath, type SiteLocale } from "@/lib/locale-paths";

function HeroMeta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium tracking-wide text-[color:var(--marketing-text)]">{label}</p>
      <p className="mt-1 text-sm leading-relaxed text-[color:var(--marketing-text)]">{value}</p>
    </div>
  );
}

function copy(locale: SiteLocale) {
  if (locale === "zh") {
    return {
      back: "返回产品列表",
      route: "线路",
      duration: "行程天数",
      groupSize: "团型",
      category: "产品类型",
      highlights: "产品亮点",
      highlightsDesc: "目的地体验、文化活动、小团服务与品质保障。",
      itinerary: "详细行程",
      itineraryDesc: "按天展开行程安排，便于合作伙伴报价与行程讲解。",
      quality: "逍遥品质承诺",
      qualityDesc: "真实产品信息、明确品质承诺、合作伙伴口碑保护。",
      included: "费用包含",
      excluded: "费用不含",
      download: "下载完整行程",
      downloadTitle: "下载行程资料",
      downloadDesc: "获取完整行程、包含项目与操作说明，便于合作伙伴存档与转发。",
      contactTitle: "获取报价与落地支持",
      contactDesc: "欢迎联系逍遥旅行，获取目的地产品报价、成团支持与地接执行方案。",
      contactLabel: "联系我们",
      whatsappLabel: "WhatsApp",
      emailLabel: "Email",
    };
  }

  return {
    back: "Back to Products",
    route: "Route",
    duration: "Duration",
    groupSize: "Group Size",
    category: "Category",
    highlights: "Product Highlights",
    highlightsDesc:
      "Destination experience, cultural activities, small-group service and quality guarantee.",
    itinerary: "Itinerary",
    itineraryDesc: "Day-by-day program outline for partner quoting and guest briefings.",
    quality: "Xiaoyao Quality Commitment",
    qualityDesc:
      "Authentic product information, clear quality pledges and partner reputation protection.",
    included: "Included",
    excluded: "Not Included",
    download: "Download Full Itinerary",
    downloadTitle: "Download Itinerary",
    downloadDesc:
      "Access the full itinerary, inclusions and operational notes for partner reference.",
    contactTitle: "Request Pricing & Ground Support",
    contactDesc:
      "Contact Xiaoyao Travel for destination pricing, group operations and ground execution support.",
    contactLabel: "Contact Us",
    whatsappLabel: "WhatsApp",
    emailLabel: "Email",
  };
}

export function ProductDetailPageContent({
  product,
  locale,
}: {
  product: Product;
  locale: SiteLocale;
}) {
  if (product.id === overseasHeritageId) return <HeritageProductDetail locale={locale} />;
  if (product.id === SAMPLE_PRODUCT_ID) return <SampleProductDetail product={product} locale={locale} />;

  const t = copy(locale);
  const title = getProductTitle(product, locale);
  const subtitle = locale === "zh" ? product.titleEN : product.titleCN;
  const originalLanguage = locale === "en" && product.itinerary.some(day => /^Day \d+ program\. See Chinese itinerary/.test(day.descriptionEN));
  const download = product.pdfFile && publicFileExists(product.pdfFile) ? product.pdfFile : "";
  const format = download.split(".").at(-1)?.toUpperCase();
  const downloadLabel = locale === "zh" ? `${t.download} · ${format}` : `${t.download} · ${format}${originalLanguage ? " in Chinese" : ""}`;
  const whatsappHref = `${CONTACT_WHATSAPP_URL}?text=${encodeURIComponent(locale === "zh"
    ? `您好，我想咨询「${title}」的团队接待方案。`
    : `Hello Xiaoyao Travel, I’d like to discuss a group proposal for ${title}.`)}`;
  const route = getProductRoute(product, locale);
  const duration = getProductDuration(product, locale);
  const groupSize = getProductGroupSize(product, locale);
  const category = getProductCategory(product, locale);
  const tags = getProductTags(product, locale);
  const included = locale === "zh" ? product.included.cn : product.included.en;
  const excluded = locale === "zh" ? product.excluded.cn : product.excluded.en;
  const contactHref = proposalHref(locale);
  const productsHref = localePath("/products", locale);

  return (
    <main className={rhythm.stack}>
      <section className="border-b border-[var(--marketing-border)] bg-[var(--marketing-bg)]">
        <Container className="grid items-center gap-8 py-12 sm:py-16 lg:grid-cols-[1.2fr_0.8fr] lg:gap-12">
          <div><Link href={productsHref} className="text-sm text-[#087d70]">← {t.back}</Link><p className="mt-6 text-xs tracking-widest text-[#087d70]">{category}</p><h1 className="mt-4 font-[family-name:var(--marketing-editorial)] text-3xl leading-tight sm:text-4xl lg:text-5xl">{title}</h1><p className="mt-3 text-base text-[color:var(--marketing-muted)]">{subtitle}</p>
          {tags.length>0&&<div className="mt-5 flex flex-wrap gap-2">{tags.map(tag=><span key={tag} className="rounded-full border border-[var(--marketing-border)] bg-white px-3 py-1.5 text-xs">{tag}</span>)}</div>}
          <div className="mt-7 grid gap-5 sm:grid-cols-2"><HeroMeta label={t.route} value={route}/><HeroMeta label={t.duration} value={duration}/><HeroMeta label={t.groupSize} value={groupSize}/><HeroMeta label={t.category} value={category}/></div></div>
          <div className="relative aspect-[4/5] overflow-hidden rounded-[22px]"><Image src={product.coverImage} alt={title} fill priority unoptimized className="object-cover" sizes="(min-width:1024px) 40vw, 90vw"/></div>
        </Container>
      </section>

      <Section tone="ivory" className={rhythm.module}>
        <Container>
          <Title title={t.highlights} description={t.highlightsDesc} />
          <div className={`${rhythm.body} grid gap-4 sm:grid-cols-2 lg:gap-5`}>
            {product.highlights.map((item) => (
              <article
                key={item.titleEN}
                className="rounded-xl2 border border-[var(--marketing-border)] bg-white px-5 py-6 shadow-[var(--marketing-shadow)] sm:px-6"
              >
                <div className="h-px w-8 bg-gold-400/55" aria-hidden />
                <h3 className="mt-4 font-[family-name:var(--font-display)] text-xl tracking-tightish text-[color:var(--marketing-muted)]">
                  {locale === "zh" ? item.titleCN : item.titleEN}
                </h3>
                {(!originalLanguage || !/\p{Script=Han}/u.test(item.descriptionEN)) && <p className="mt-3 text-sm leading-relaxed text-[color:var(--marketing-muted)]">
                  {locale === "zh" ? item.descriptionCN : item.descriptionEN}
                </p>}
              </article>
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="navy" className={`${rhythm.module} !bg-[var(--marketing-bg)]`}>
        <Container>
          <Title title={t.itinerary} description={t.itineraryDesc} invert />
          <div className={`${rhythm.body} grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-12`}>
            <div className="max-w-md">
              <p className="text-sm leading-relaxed text-[color:var(--marketing-text)]">
                {route}
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[color:var(--marketing-text)]">
                {duration} · {groupSize}
              </p>
              {originalLanguage && <p className="mt-4 text-sm">The detailed itinerary below is in Chinese. Contact us for assistance with the English programme.</p>}
              {download && <div className="mt-8 hidden lg:block">
                <ButtonLink href={download} variant="primary" external>{downloadLabel}</ButtonLink>
              </div>}
            </div>
            <div lang={originalLanguage ? "zh-CN" : undefined}><ItineraryAccordion days={product.itinerary} locale={originalLanguage ? "zh" : locale} /></div>
          </div>
        </Container>
      </Section>

      {!originalLanguage && product.destination !== "northeast" && <Section tone="ivory" className={rhythm.module}>
        <Container>
          <Title title={t.quality} description={t.qualityDesc} />
          <div className={`${rhythm.body} grid gap-4 md:grid-cols-3`}>
            {product.qualityCommitment.map((item) => (
              <article
                key={item.titleEN}
                className="rounded-xl2 border border-[var(--marketing-border)] bg-white px-5 py-6 shadow-[var(--marketing-shadow)] sm:px-6"
              >
                <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#087d70]">
                  Xiaoyao
                </p>
                <h3 className="mt-3 font-[family-name:var(--font-display)] text-xl tracking-tightish text-[color:var(--marketing-muted)]">
                  {locale === "zh" ? item.titleCN : item.titleEN}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[color:var(--marketing-muted)]">
                  {locale === "zh" ? item.descriptionCN : item.descriptionEN}
                </p>
              </article>
            ))}
          </div>
        </Container>
      </Section>}

      <Section tone="navy" className={rhythm.module}>
        <Container>
          <div lang={originalLanguage ? "zh-CN" : undefined} className="grid gap-5 md:grid-cols-2">
            <article className="rounded-xl2 border border-[var(--marketing-border)] bg-[var(--marketing-surface)] p-6 sm:p-7">
              <h2 className="font-[family-name:var(--font-display)] text-2xl tracking-tightish text-[color:var(--marketing-text)]">
                {originalLanguage ? "费用包含" : t.included}
              </h2>
              <ul className="mt-5 space-y-3">
                {included.map((item) => (
                  <li
                    key={item}
                    className="flex gap-3 text-sm leading-relaxed text-[color:var(--marketing-text)]"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-400" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="rounded-xl2 border border-[var(--marketing-border)] bg-[var(--marketing-surface)] p-6 sm:p-7">
              <h2 className="font-[family-name:var(--font-display)] text-2xl tracking-tightish text-[color:var(--marketing-text)]">
                {originalLanguage ? "费用不含" : t.excluded}
              </h2>
              <ul className="mt-5 space-y-3">
                {excluded.map((item) => (
                  <li
                    key={item}
                    className="flex gap-3 text-sm leading-relaxed text-[color:var(--marketing-text)]"
                  >
                    <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-ivory-100/35" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          </div>
        </Container>
      </Section>

      {download && <Section tone="ivory" className={rhythm.module}>
        <Container>
          <div className="mx-auto max-w-2xl rounded-xl2 border border-[var(--marketing-border)] bg-white px-6 py-10 text-center shadow-[var(--marketing-shadow)] sm:px-10">
            <Title
              title={t.downloadTitle}
              description={t.downloadDesc}
              className="mx-auto"
            />
            <div className="mt-8 flex justify-center">
              <ButtonLink href={download} variant="primary" external>{downloadLabel}</ButtonLink>
            </div>
          </div>
        </Container>
      </Section>}

      <Section tone="navy" className={rhythm.module}>
        <Container>
          <div className="mx-auto max-w-2xl">
            <CTABox
              title={t.contactTitle}
              description={t.contactDesc}
              actions={
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <ButtonLink href={contactHref} variant="primary">
                    {t.contactLabel}
                  </ButtonLink>
                  <ButtonLink href={whatsappHref} variant="secondary" external>
                    <IconMessage className="mr-1.5 h-4 w-4 shrink-0" />
                    {t.whatsappLabel}
                  </ButtonLink>
                  <ButtonLink href={CONTACT_EMAIL_MAILTO} variant="secondary">
                    <IconMail className="mr-1.5 h-4 w-4 shrink-0" />
                    {t.emailLabel}
                  </ButtonLink>
                </div>
              }
            />
          </div>
        </Container>
      </Section>
    </main>
  );
}
