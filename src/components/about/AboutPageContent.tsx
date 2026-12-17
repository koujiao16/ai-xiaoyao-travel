import rhythm from "@/components/site/MarketingRhythm.module.css";
import { Container } from "@/components/ui/Container";
import { Title } from "@/components/ui/Title";
import { ButtonLink } from "@/components/ui/Button";
import { Stat } from "@/components/ui/Stat";
import { BrandCard } from "@/components/home/BrandCard";
import { NetworkMapPreview } from "@/components/home/NetworkMapPreview";
import { XiaoyaoStandard } from "@/components/home/XiaoyaoStandard";
import { homeContentEn, homeContentZh } from "@/lib/home-content";
import Link from "next/link";
import Image from "next/image";
import { DestinationFleet } from "@/components/destinations/editorial/DestinationHighlights";
import { FooterQrCards } from "@/components/home/FooterQrCards";
import { fleetVehicles } from "@/data/fleet-vehicles";
import { proposalHref } from "@/lib/public-links";
import { workCaseHref } from "@/lib/home-work-content";
import { OFFICE_LOCATIONS } from "@/lib/office-locations";
import { CONTACT_EMAIL, CONTACT_EMAIL_MAILTO, CONTACT_WHATSAPP_URL } from "@/lib/contact";
import type { SiteLocale } from "@/lib/locale-paths";

const roles = [
  ["导游服务", "按语种、团型与讲解主题安排专业导游，支持当地协调与团队沟通。", "Guides", "Match professional guides to the group, language and subject, with local coordination and group communication."],
  ["计调协调", "核对路线、车辆及景区预约，协调酒店入住、餐厅预订及特殊餐食。", "Operations Planning", "Confirm routes, vehicles and attraction bookings. Coordinate hotel check-in, dining and dietary needs."],
  ["团队执行", "衔接接送、景区和活动，统筹团队动线及现场沟通。", "On-site Delivery", "Coordinate transfers, visits, activities, group movement and on-site communication."],
  ["品质管理", "与合作方确认服务条款、异常处理与行后反馈。", "Quality Management", "Agree service terms, contingency arrangements and follow-up with partners."],
];

export function AboutPageContent({ locale }: { locale: SiteLocale }) {
  const zh = locale === "zh";
  const t = (cn: string, en: string) => zh ? cn : en;
  const contact = proposalHref(locale);
  const photoCount = fleetVehicles.reduce((count, vehicle) => count + vehicle.photos.length, 0);
  const { brands, network } = zh ? homeContentZh : homeContentEn;
  const offices = OFFICE_LOCATIONS.filter(office => office.slug !== "hangzhou");
  const card = "rounded-[20px] border border-[var(--marketing-border)] bg-white p-5 shadow-[var(--marketing-shadow)]";
  return <main className={rhythm.stack}>
    <section className="py-12 sm:py-16">
      <Container>
        <div className="rounded-[28px] border border-[#b6cdcf] bg-white px-6 py-12 shadow-[var(--marketing-shadow)] sm:px-12 sm:py-16">
          <p className="text-sm font-medium uppercase tracking-widest text-[#087d70]">About Ai Xiaoyao</p>
          <h1 className="mt-4 text-4xl text-[#183c43] sm:text-6xl">{t("不止于旅行，更值得托付。", "Your Trusted Partner in China.")}</h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed">{t("为海外旅行社、学校与企业提供中国入境旅游地接服务。", "China inbound destination management for overseas travel agencies, schools and businesses.")}</p>
          <ButtonLink href={contact} variant="primary" className="mt-6">{t("获取合作方案", "Request a Partnership Proposal")}</ButtonLink>
        </div>
      </Container>
    </section>
    <section className={rhythm.module} id="who-we-are">
      <Container><Title eyebrow="Who We Are" title={t("我们是谁", "Who We Are")} description={t(
        "爱逍遥旅游由黑龙江逍遥国际旅行社运营，延续民间旅游集团的品质旅行理念。我们面向海外旅行社、学校与企业，提供行程策划、本地接待与跨区域团队执行。",
        "Ai Xiaoyao Travel is operated by Heilongjiang Xiaoyao International Travel Agency and draws on the service philosophy of Minjian Travel Group. We plan and deliver China programmes for overseas travel agencies, schools and businesses."
      )} /></Container>
    </section>
    <section className={`${rhythm.module} ${rhythm.distinct} bg-[#f6f1e8]`} id="our-network">
      <Container className="grid items-center gap-8 lg:grid-cols-2">
        <div><Title eyebrow="Our Network" title={t("四地自营运营网络", "Four Self-operated Destination Teams")} description={network.description} />
          {network.nationwideDescription && <p className="mt-4 text-sm">{network.nationwideDescription}</p>}
          <div className={`${rhythm.body} grid gap-3 sm:grid-cols-3`}>{network.stats.map(stat => <Stat key={stat.label} {...stat} />)}</div>
        </div>
        <NetworkMapPreview src="/images/network-map.jpg" alt={network.imageAlt} hint={network.clickToEnlarge} />
      </Container>
    </section>
    <section className={rhythm.module} id="behind-every-journey">
      <Container><Title eyebrow="Behind Every Journey" title={t("每一程背后的团队", "Behind Every Journey")} />
        <div className={`${rhythm.body} grid gap-4 sm:grid-cols-2 lg:grid-cols-4`}>{roles.map(([cn, cnText, en, enText]) => <article className={card} key={en}><h3 className="text-lg text-[#183c43]">{t(cn, en)}</h3><p className="mt-2 text-sm leading-relaxed">{t(cnText, enText)}</p></article>)}</div>
        <Link href={workCaseHref(locale)} className="mt-5 inline-block text-sm font-medium text-[#087d70] underline underline-offset-4">{t("查看真实接待案例", "Explore Our Work")}</Link>
      </Container>
    </section>
    <section className={rhythm.module} id="about-fleet" aria-labelledby="about-fleet-title">
      <Container>
        <h2 id="about-fleet-title" className="text-3xl tracking-tightish text-[#183c43] sm:text-4xl">{t("车辆与地接运营", "Fleet & Operations")}</h2>
        <p className="mt-4 max-w-2xl leading-relaxed">{t(
          `${fleetVehicles.length} 款车型，5–50 座，按五类查看 ${photoCount} 张外观、内饰及座椅照片。实际调配按目的地、团队人数、行李和行程确认。`,
          `${fleetVehicles.length} vehicle models from 5 to 50 seats, with ${photoCount} exterior, interior and seating photos across five categories. Availability is confirmed for the destination, group size, baggage and itinerary.`
        )}</p>
        <div id="fleet-gallery" className={rhythm.body}><DestinationFleet isZh={zh} /></div>
        <div className={`${rhythm.body} grid items-center gap-8 lg:grid-cols-2`}>
          <figure className="overflow-hidden rounded-2xl border border-[var(--marketing-border)] bg-white">
            <div className="relative aspect-video">
              <Image src="/images/products/shaanxi-henan/fleet/departure.webp" fill sizes="(min-width: 1024px) 580px, 94vw" className="object-cover"
                alt={t("接待车辆在场馆外候发", "Tour vehicles waiting at the group departure point")} />
            </div>
          </figure>
          <div>
            <h3 className="text-xl font-medium text-[#183c43]">{t("大团车辆调度", "Large-group Transport Coordination")}</h3>
            <p className="mt-3 leading-relaxed">{t(
              "按航班、车次与团队名单分车，提前确认集合点、行李空间、导游分组及现场调度联络。随车用品、应急备选和服务范围逐团确认。",
              "Assign vehicles around arrival schedules and group lists. Confirm pickup points, luggage space, guiding teams and on-site contacts, then agree onboard supplies and contingency arrangements for each group."
            )}</p>
            <ButtonLink href={workCaseHref(locale)} variant="secondaryDark" className="mt-4">{t("查看真实接待案例", "See Reception Cases")}</ButtonLink>
          </div>
        </div>
      </Container>
    </section>
    <XiaoyaoStandard locale={locale}>
      <Container className={rhythm.body}><p className="rounded-2xl border border-[#b6cdcf] bg-[#edf5f3] p-5 text-lg font-medium text-[#183c43]">{t("把品质承诺写进合同内。", "We put our quality commitments in the contract.")}</p></Container>
    </XiaoyaoStandard>
    <section className={rhythm.module} id="our-brands">
      <Container><Title eyebrow="Our Brands" title={t("我们的品牌", "Our Brands")} />
        <div className={`${rhythm.body} grid gap-4 sm:grid-cols-3`}>{brands.cards.map(brand => <BrandCard key={brand.title} {...brand} />)}</div>
      </Container>
    </section>
    <section className={rhythm.module} id="partner-with-us">
      <Container><Title eyebrow="Partner With Us" title={t("与爱逍遥合作", "Partner With Us")} description={t("联系四地运营办公室，或将团队需求发给我们。", "Contact our four destination offices or share your group requirements with us.")} />
        <div className={`${rhythm.body} grid gap-4 sm:grid-cols-2 lg:grid-cols-4`}>{offices.map(office => <article className={card} key={office.slug}><h3 className="text-lg text-[#183c43]">{office[locale].name}</h3><address className="mt-2 text-sm not-italic leading-relaxed">{office[locale].address}</address></article>)}</div>
        <div className="mt-6 flex flex-wrap items-center gap-4"><ButtonLink href={contact} variant="primary">{t("合作询盘", "Request a Proposal")}</ButtonLink><a href={CONTACT_EMAIL_MAILTO}>{CONTACT_EMAIL}</a><a href={CONTACT_WHATSAPP_URL} target="_blank" rel="noreferrer">WhatsApp</a></div>
        <div className={rhythm.body}><FooterQrCards isZh={zh} /></div>
      </Container>
    </section>
  </main>;
}
