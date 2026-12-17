import { destinationsHref, proposalHref } from "@/lib/public-links";
import rhythm from "@/components/site/MarketingRhythm.module.css";
import { BreadcrumbData } from "@/components/site/StructuredData";
import { getProductCardContent } from "@/lib/product-card-content";
import Image from "next/image";
import Link from "next/link";
import { HomeSectionHeading } from "@/components/home/HomeSectionHeading";
import { JourneyGallery } from "@/components/home/JourneyGallery";
import { DestinationHeroVideo } from "../DestinationHeroVideo";
import { TripIcon } from "@/components/products/heritage/TripServiceStandards";
import { getProductById } from "@/data/products";
import { CONTACT_EMAIL, CONTACT_EMAIL_MAILTO } from "@/lib/contact";
import type { SiteLocale } from "@/lib/locale-paths";
import { OFFICE_LOCATIONS } from "@/lib/office-locations";
import type { getShaanxiEditorial } from "@/lib/shaanxi-editorial";
import type { getHenanEditorial } from "@/lib/henan-editorial";
import type { getNortheastEditorial } from "@/lib/northeast-editorial";
import { DestinationExperiences, DestinationFleet } from "./DestinationHighlights";
import { DestinationInquiry } from "./DestinationInquiry";
import { PhotoCredit } from "./PhotoCredit";
import styles from "./DestinationEditorial.module.css";

export function DestinationEditorialPage({ data, locale }: { data: ReturnType<typeof getShaanxiEditorial> | ReturnType<typeof getHenanEditorial> | ReturnType<typeof getNortheastEditorial>; locale: SiteLocale }) {
  const isZh = locale === "zh";
  const t = (zh: string, en: string) => isZh ? zh : en;
  const proposal = t("获取定制方案", "Request a Proposal");
  const inquiryHref = proposalHref(locale);
  const officeSlugs = "officeSlugs" in data ? data.officeSlugs : [data.officeSlug];
  const offices = OFFICE_LOCATIONS.filter(item => officeSlugs.includes(item.slug)).map(item => ({ slug: item.slug, ...item[locale] }));
  const fleetIds = "fleetIds" in data ? data.fleetIds : undefined;
  const items = data.featuredProducts.flatMap(id => {
    const product = getProductById(id);
    if (!product || product.listingOnly) return [];
    const card = getProductCardContent(product, locale);
    const highlights = !isZh && "journeyHighlights" in data ? data.journeyHighlights[id] : undefined;
    return [highlights ? { ...card, highlights } : card];
  });

  return <main className={`${styles.page} ${rhythm.stack} ${rhythm.inset}`}>
    <BreadcrumbData locale={locale} trail={[[t("目的地", "Destinations"), destinationsHref("en")], [data.destinationName, `/destinations/${data.slug}`]]} />
    <section id="destination-hero" aria-labelledby="destination-title">
      <div className={styles.hero}>
        <div className={styles.heroImage}>
          <Image src={data.hero.src} alt={data.hero.alt} fill priority sizes="(min-width: 1280px) 1216px, 96vw" className="object-cover" />
          <DestinationHeroVideo slug={data.slug} isZh={isZh} />
        </div>
        <div className={styles.heroText}>
          <p className={styles.kicker}>{data.hero.eyebrow}</p>
          <h1 id="destination-title">{data.hero.title}</h1>
          <p>{data.hero.description}</p>
          <div className={styles.actions}>
            {items.length > 0 && <Link href="#destination-journeys" className="brand-primary">{data.hero.action}</Link>}
            <Link href={inquiryHref} className="brand-primary">{proposal}</Link>
          </div>
        </div>
      </div>
      <div className={styles.heroCredit}><span>{t("备用照片", "Fallback photo")} · </span><PhotoCredit photo={data.hero.credit} isZh={isZh} /></div>
    </section>

    <section className={`${rhythm.module} ${styles.section}`} id="destination-operations" aria-labelledby="operations-title">
      <HomeSectionHeading id="operations-title" title={data.operations.title} description={data.operations.introduction}
        eyebrow={isZh ? "LOCAL OPERATIONS" : undefined} />
      <div className={`${rhythm.body} ${styles.operations}`}>
        <figure className={styles.operationPhoto}>
          <Image src={data.operations.src} alt={data.operations.alt} fill sizes="(min-width: 1280px) 605px, (min-width: 768px) 52vw, 92vw" className="object-cover" />
          <figcaption>{data.operations.caption}</figcaption>
        </figure>
        <ul className={styles.operationList}>
          {data.operations.services.map(service => <li key={service}><TripIcon name="check" /><span>{service}</span></li>)}
        </ul>
      </div>
      {"credit" in data.operations && <div className={styles.heroCredit}><PhotoCredit photo={data.operations.credit} isZh={isZh} /></div>}
    </section>

    {items.length > 0 && <section className={`${rhythm.module} ${styles.section}`} id="destination-journeys" aria-labelledby="destination-journeys-title">
      <HomeSectionHeading id="destination-journeys-title" title={data.journeysTitle} description={data.journeysDescription}
        eyebrow={isZh ? "CURATED JOURNEYS" : undefined} />
      <div className={rhythm.body}><JourneyGallery items={items} isZh={isZh} compact={false} /></div>
    </section>}

    <section className={`${rhythm.module} ${styles.section}`} id="destination-experiences" aria-labelledby="experience-title">
      <HomeSectionHeading id="experience-title" title={data.signature.title} description={data.signature.description} eyebrow="SIGNATURE EXPERIENCES" />
      <div className={rhythm.body}><DestinationExperiences items={data.signature.items} isZh={isZh} destination={data.destinationName} /></div>
    </section>

    {"casesTitle" in data && data.cases.length > 0 && <section className={`${rhythm.module} ${styles.section}`} id="destination-cases" aria-labelledby="destination-cases-title">
      <HomeSectionHeading id="destination-cases-title" title={data.casesTitle} description={data.casesDescription}
        eyebrow={isZh ? (data.slug === "henan" ? "OUR WORK IN HENAN" : "OUR WORK IN SHAANXI") : undefined} />
      <div className={`${rhythm.body} ${styles.cases} ${data.cases.length === 1 ? styles.singleCase : ""}`}>
        {data.cases.map(item => <article className={styles.editorialCard} key={item.title}>
          {"src" in item && <div className={styles.cardPhoto}><Image src={item.src} alt={item.title} fill sizes="(min-width: 1280px) 594px, (min-width: 640px) 47vw, 92vw" className={styles.image} /></div>}
          <div className={styles.cardBody}>
            <p className={styles.caseScope}>{item.routeLabel}</p><h3>{item.title}</h3><p>{item.description}</p>
            <Link className={styles.textLink} href={item.href}>{t("查看相关案例", "See related case information")} <span aria-hidden>↗</span></Link>
          </div>
        </article>)}
      </div>
    </section>}

    {fleetIds?.length !== 0 && <section className={`${rhythm.module} ${styles.section}`} id="destination-fleet" aria-labelledby="destination-fleet-title">
      <HomeSectionHeading id="destination-fleet-title" title={t("品质出行，从每一程开始", "Our Fleet")}
        description={"fleetDescription" in data ? data.fleetDescription : t("灵活匹配不同规模团队的出行需求。", "Transport matched to your group’s size and needs.")} />
      <div className={rhythm.body}><DestinationFleet isZh={isZh} vehicleIds={fleetIds} /></div>
    </section>}

    <section className={`${rhythm.module} ${styles.section}`} id="destination-inquiry" aria-labelledby="destination-inquiry-title">
      <HomeSectionHeading id="destination-inquiry-title" title={data.servicesTitle} description={t("从接待方案到行后反馈，逐团落实已确认的服务安排。", "From proposal to follow-up, we coordinate the arrangements agreed for your group.")}
        eyebrow={isZh ? "THE XIAOYAO STANDARD" : undefined} />
      <div className={`${rhythm.body} ${styles.serviceCard}`}>
        <ul className={styles.serviceList}>
          {data.services.map(item => <li key={item.title}><TripIcon name={item.icon} /><div><h3>{item.title}</h3><p>{item.description}</p></div></li>)}
        </ul>
        <p className={styles.commitment}>{t("把品质承诺写进合同内。", "Put quality commitments in writing.")}</p>
        <div className={styles.contact}>
          <div>
            {offices.map(office => <div key={office.slug}><h3>{office.name}{data.slug !== "henan" && ` ${t("办公室", "office")}`}</h3><address>{office.address}</address></div>)}
            <a href={CONTACT_EMAIL_MAILTO} className={styles.textLink}>{CONTACT_EMAIL}</a>
          </div>
          <div><Link href={inquiryHref} className={`brand-primary ${styles.proposal}`}>{proposal}</Link>
            <DestinationInquiry destination={data.destinationName} isZh={isZh} />
          </div>
        </div>
      </div>
    </section>
  </main>;
}
