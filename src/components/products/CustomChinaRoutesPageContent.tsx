import { proposalHref } from "@/lib/public-links";
import { PageHero } from "@/components/ui/PageHero";
import { Container } from "@/components/ui/Container";
import { Section } from "@/components/ui/Section";
import { Title } from "@/components/ui/Title";
import { FeatureCard } from "@/components/ui/FeatureCard";
import { ButtonLink } from "@/components/ui/Button";
import { CTABox } from "@/components/ui/CTABox";
import { IconMail, IconMessage } from "@/components/ui/Icons";
import {
  CONTACT_EMAIL_MAILTO,
  CONTACT_WHATSAPP_URL,
} from "@/lib/contact";
import type { SiteLocale } from "@/lib/locale-paths";
import {
  getCustomChinaRoutesContent,
  type CustomChinaRouteMediaPlaceholder,
} from "@/lib/custom-china-routes-content";

function MediaPlaceholderCard({ item }: { item: CustomChinaRouteMediaPlaceholder }) {
  // Future image: item.imagePath
  // e.g. /images/routes/beijing-xian-shanghai.jpg, beijing-xian-luoyang.jpg, etc.
  return (
    <div className="overflow-hidden rounded-xl2 border border-[var(--marketing-border)] bg-[var(--marketing-surface)] shadow-[var(--marketing-shadow)]">
      <div className="relative aspect-[4/3] overflow-hidden bg-[#edf1e9]">
        <div className="absolute inset-0 bg-transparent" />
        <div className="absolute inset-0 flex items-center justify-center px-4">
          <span className="text-center text-[10px] leading-snug tracking-[0.12em] text-[color:var(--marketing-text)]">
            {item.label}
          </span>
        </div>
      </div>
    </div>
  );
}

function ProductFinalCta({
  locale,
  title,
  description,
  contactLabel,
  whatsappLabel,
  emailLabel,
}: {
  locale: SiteLocale;
  title: string;
  description: string;
  contactLabel: string;
  whatsappLabel: string;
  emailLabel: string;
}) {
  const contactHref = proposalHref(locale);

  return (
    <Section tone="navy" className="!pb-16 sm:!pb-20">
      <Container>
        <div className="mx-auto max-w-2xl">
          <CTABox
            title={title}
            description={description}
            actions={
              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <ButtonLink href={contactHref} variant="primary">
                  {contactLabel}
                </ButtonLink>
                <ButtonLink href={CONTACT_WHATSAPP_URL} variant="secondary" external>
                  <IconMessage className="mr-1.5 h-4 w-4 shrink-0" />
                  {whatsappLabel}
                </ButtonLink>
                <ButtonLink href={CONTACT_EMAIL_MAILTO} variant="secondary">
                  <IconMail className="mr-1.5 h-4 w-4 shrink-0" />
                  {emailLabel}
                </ButtonLink>
              </div>
            }
          />
        </div>
      </Container>
    </Section>
  );
}

export function CustomChinaRoutesPageContent({ locale }: { locale: SiteLocale }) {
  const content = getCustomChinaRoutesContent(locale);

  return (
    <main>
      <PageHero eyebrow={content.heroEyebrow} title={content.heroTitle} subtitle={content.heroSubtitle} description={content.heroDescription} imageSrc="/images/hero-xian-wall.svg" />

      <Section tone="ivory">
        <Container>
          <Title title={content.featuredRoutes.title} />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {content.featuredRoutes.routes.map((route) => (
              <FeatureCard
                key={route.title}
                tone="ivory"
                title={route.title}
                description={route.description}
              />
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="navy">
        <Container>
          <Title title={content.whatWeProvide.title} invert />
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {content.whatWeProvide.items.map((item) => (
              <FeatureCard key={item} title={item} />
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="ivory">
        <Container>
          <Title title={content.bestFor.title} />
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {content.bestFor.items.map((item) => (
              <FeatureCard key={item} tone="ivory" title={item} />
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="navy">
        <Container>
          <Title title={content.mediaPlaceholders.title} invert />
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {content.mediaPlaceholders.items.map((item) => (
              <MediaPlaceholderCard key={item.imagePath} item={item} />
            ))}
          </div>
        </Container>
      </Section>

      <ProductFinalCta
        locale={locale}
        title={content.finalCta.title}
        description={content.finalCta.description}
        contactLabel={content.finalCta.contactLabel}
        whatsappLabel={content.finalCta.whatsappLabel}
        emailLabel={content.finalCta.emailLabel}
      />
    </main>
  );
}
