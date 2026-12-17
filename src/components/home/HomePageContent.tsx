import { destinationsHref, proposalHref } from "@/lib/public-links";
import { HomeFooter } from "@/components/home/HomeFooter";
import rhythm from "@/components/site/MarketingRhythm.module.css";
import { OrganizationData } from "@/components/site/StructuredData";
import { Newsletter } from "@/components/newsletter/Newsletter";
import { newsletterReady } from "@/lib/newsletter/server";
import { XiaoyaoStandard } from "@/components/home/XiaoyaoStandard";
import { ClientVoices } from "@/components/home/ClientVoices";
import { SectionIcon } from "@/components/ui/SectionIcon";
import { OurWork } from "@/components/home/OurWork";
import { HomeHeroVideo } from "@/components/home/HomeHeroVideo";
import { Container } from "@/components/ui/Container";
import { IconMessage } from "@/components/ui/Icons";
import { HomeSectionHeading } from "@/components/home/HomeSectionHeading";
import { DestinationShowcaseCard } from "@/components/home/DestinationShowcaseCard";
import { NetworkMapPreview } from "@/components/home/NetworkMapPreview";
import { HomeFinalSection } from "@/components/home/HomeFinalSection";
import { SelectedJourneys } from "@/components/home/SelectedJourneys";
import { Media } from "@/components/ui/Media";
import { Section } from "@/components/ui/Section";
import { Stat } from "@/components/ui/Stat";
import { Title } from "@/components/ui/Title";
import type { HomeContent } from "@/lib/home-content";
import type { SiteLocale } from "@/lib/locale-paths";
import { localePath } from "@/lib/locale-paths";
import Link from "next/link";

export function HomePageContent({
  content,
  locale = "en",
}: {
  content: HomeContent;
  locale?: SiteLocale;
}) {
  const { hero, network, destinations } = content;
  const p = (path: string) => localePath(path, locale);

  return (
    <>
      <main className={`${rhythm.stack} ${rhythm.home} overflow-x-hidden bg-[#F7F7F4]`}>
        <OrganizationData />
        <section aria-labelledby="home-hero-heading" className="relative mx-3 mb-4 mt-3 flex min-h-[570px] items-end overflow-hidden rounded-[30px] bg-[#F7F7F4] sm:mx-6 sm:mb-6 sm:mt-5 sm:min-h-[660px] lg:mx-8 lg:min-h-[min(820px,90svh)] lg:rounded-[40px]">
          <div className="absolute inset-0">
            <Media src="/images/home-hero-poster.jpg" alt={hero.imageAlt} priority className="object-cover" />
            <HomeHeroVideo />
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_100%_100%_at_0%_100%,rgba(247,247,244,0.98)_0%,rgba(247,247,244,0.88)_28%,rgba(247,247,244,0.35)_55%,transparent_78%)]" />
          <div className="relative w-full px-6 pb-9 pt-36 text-[#262626] sm:px-10 sm:pb-12 lg:px-14 lg:pb-14">
            <p className="mb-5 max-w-xl text-xs leading-relaxed text-[#41413b] sm:text-sm">{hero.badge}</p>
            <h1 id="home-hero-heading" className="flex max-w-4xl flex-wrap items-baseline gap-x-3 gap-y-2 leading-[1.05] sm:gap-x-5">
              <span className="text-[clamp(2rem,6.5vw,6.5rem)] font-semibold tracking-[-0.045em]">爱逍遥旅游</span>
              <span className="whitespace-nowrap font-[family-name:var(--font-display)] text-[clamp(1rem,2.2vw,2rem)] font-medium tracking-[-0.025em]">Ai Xiaoyao</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#33332f] sm:text-lg">{hero.subtitle}</p>
            <div className="mt-7 flex flex-wrap gap-3 sm:mt-8">
              <Link href={proposalHref(locale)} className="inline-flex min-h-12 items-center justify-center rounded-full brand-primary px-6 py-3 text-sm font-semibold text-white transition-colors  focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#262626] motion-reduce:transition-none">{locale === "zh" ? "获取定制方案" : "Request a Proposal"}</Link>
              <Link href={destinationsHref(locale)} className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#262626] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#41413c] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#262626] motion-reduce:transition-none">{locale === "zh" ? "探索目的地" : "Explore Destinations"}</Link>
            </div>
          </div>
        </section>

        <OurWork locale={locale} />
        <XiaoyaoStandard locale={locale} />

        <section id="destinations" aria-labelledby="destinations-heading" className={`${rhythm.module} bg-[#F7F7F4] text-[#262626]`}>
          <Container>
            <HomeSectionHeading id="destinations-heading" title={destinations.title}
              description={destinations.description} eyebrow={locale === "zh" ? "OUR DESTINATIONS" : undefined} />
            <div className={`${rhythm.body} grid auto-cols-[85%] grid-flow-col gap-5 overflow-x-auto overscroll-x-contain snap-x snap-mandatory pb-4 sm:auto-cols-[65%] lg:grid-flow-row lg:grid-cols-3 lg:gap-6 lg:overflow-visible`}>
              {destinations.cards.map((card) => (
                <DestinationShowcaseCard
                  key={card.href}
                  locale={locale}
                  title={card.title}
                  subtitle={card.subtitle}
                  href={p(card.href)}
                  imageSrc={card.imageSrc}
                  imageAlt={card.imageAlt}
                />
              ))}
            </div>
          </Container>
        </section>

        <SelectedJourneys locale={locale} />

        <Section tone="ivory" className={`${rhythm.module} ${rhythm.distinct} !bg-[#f6f1e8]`}>
          <Container>
            <div className="grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-14">
              <div className="lg:col-span-5">
                <Title
                  icon={<SectionIcon theme="network" />}
                  eyebrow={network.eyebrow}
                  title={network.title}
                  description={network.description}
                />
                {network.nationwideDescription && <p className="mt-5 text-sm leading-relaxed text-[#62625d]">{network.nationwideDescription}</p>}
                <div className={`${rhythm.body} grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-5`}>
                  {network.stats.map((stat) => (
                    <Stat key={stat.label} label={stat.label} value={stat.value} />
                  ))}
                </div>
              </div>
              <div className="min-w-0 lg:col-span-7">
                <NetworkMapPreview
                  src="/images/network-map.jpg"
                  alt={network.imageAlt}
                  hint={network.clickToEnlarge}
                />
              </div>
            </div>
          </Container>
        </Section>

        <ClientVoices locale={locale} />
        <HomeFinalSection locale={locale} />
        <Newsletter locale={locale} signupEnabled={newsletterReady()} />
      </main>

      <HomeFooter locale={locale} />

      <a
        href={proposalHref(locale)}
        aria-label={hero.getProposal}
        title={hero.getProposal}
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 flex-col items-center justify-center rounded-full border border-transparent brand-primary text-white shadow-[0_10px_28px_rgba(0,0,0,0.28)]  focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-300 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-950"
      >
        <IconMessage className="h-5 w-5" />
        <span className="mt-0.5 max-w-[3.25rem] truncate text-center text-[9px] font-semibold leading-none tracking-tight">
          {hero.getProposal}
        </span>
      </a>
    </>
  );
}
