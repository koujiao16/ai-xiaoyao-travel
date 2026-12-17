import { proposalHref } from "@/lib/public-links";
import { PageHero } from "@/components/ui/PageHero";
import fs from "fs";
import path from "path";
import Image from "next/image";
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
  getStudyToursContent,
  type StudyToursCapability,
  type StudyToursResource,
  type StudyToursVideoStory,
} from "@/lib/study-tours-content";
import { cn } from "@/lib/cn";

function isResourcePdfAvailable(pdfPath: string) {
  const filePath = path.join(process.cwd(), "public", pdfPath.replace(/^\//, ""));
  return fs.existsSync(filePath);
}

function CapabilityCard({ item }: { item: StudyToursCapability }) {
  return (
    <article className="group relative min-h-[280px] overflow-hidden rounded-xl2 border border-navy-900/10 shadow-[var(--marketing-shadow)] sm:min-h-[300px]">
      <Image
        src={item.imageSrc}
        alt={item.imageAlt}
        fill
        unoptimized
        className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
        sizes="(max-width: 1024px) 100vw, 50vw"
      />
      <div
        className="absolute inset-0 bg-gradient-to-t from-[rgba(6,20,34,0.94)] via-[rgba(6,20,34,0.58)] to-[rgba(6,20,34,0.18)]"
        aria-hidden
      />
      <div className="absolute inset-x-0 bottom-0 flex flex-col justify-end p-5 sm:p-6">
        <h3 className="font-[family-name:var(--font-display)] text-xl tracking-tightish text-white sm:text-2xl">
          {item.titleZh}
        </h3>
        <p className="mt-1.5 text-xs font-medium tracking-[0.14em] text-gold-300/90 sm:text-[0.8125rem]">
          {item.titleEn}
        </p>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-ivory-100/82">
          {item.description}
        </p>
      </div>
    </article>
  );
}

function VideoStoryCard({ story }: { story: StudyToursVideoStory }) {
  // Future cover image: story.coverImagePath
  // e.g. /images/videos/video-xian-study-tour.jpg or /images/videos/video-harbin-study-tour.jpg
  return (
    <article className="overflow-hidden rounded-xl2 border border-[var(--marketing-border)] bg-[var(--marketing-surface)] shadow-[var(--marketing-shadow)]">
      <div className="relative aspect-video overflow-hidden border-b border-[var(--marketing-border)] bg-[#edf1e9]">
        <div className="absolute inset-0 bg-transparent" />
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="rounded-full border border-[var(--marketing-border)] bg-[var(--marketing-surface)] px-3 py-1 text-[10px] tracking-[0.16em] uppercase text-[color:var(--marketing-text)]">
            16:9
          </span>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <p className="text-[10px] font-medium tracking-[0.18em] uppercase text-[#087d70]">
          {story.category}
        </p>
        <h3 className="mt-2 font-[family-name:var(--font-display)] text-xl tracking-tightish text-[color:var(--marketing-text)]">
          {story.title}
        </h3>
        <p className="mt-2 text-xs text-[color:var(--marketing-text)]">{story.meta}</p>
        <p className="mt-3 text-sm leading-relaxed text-[color:var(--marketing-text)]">{story.description}</p>
        <div className="mt-5">
          <ButtonLink href={story.videoUrl} variant="secondary" external className="w-full sm:w-auto">
            {story.watchLabel}
          </ButtonLink>
        </div>
      </div>
    </article>
  );
}

function ResourceCard({
  resource,
  available,
}: {
  resource: StudyToursResource;
  available: boolean;
}) {
  // Future PDF download: resource.pdfPath
  // e.g. /resources/xian-study-tour-4-day-program.pdf
  return (
    <div className="rounded-xl2 border border-[var(--marketing-border)] bg-white p-6 shadow-[var(--marketing-shadow)] sm:p-7">
      <h3 className="text-base font-semibold tracking-tightish text-[color:var(--marketing-muted)]">
        {resource.title}
      </h3>
      <p className="mt-2 text-sm leading-relaxed text-[color:var(--marketing-muted)]">{resource.description}</p>
      <div className="mt-5">
        {available ? (
          <ButtonLink href={resource.pdfPath} variant="secondaryDark" external>
            {resource.downloadLabel}
          </ButtonLink>
        ) : (
          <span
            className={cn(
              "inline-flex cursor-not-allowed items-center justify-center rounded-full border border-[var(--marketing-border)] bg-[var(--marketing-surface)] px-5 py-3 text-sm font-medium text-[color:var(--marketing-muted)]"
            )}
            aria-disabled="true"
          >
            {resource.comingSoonLabel}
          </span>
        )}
      </div>
    </div>
  );
}

export function StudyToursPageContent({ locale }: { locale: SiteLocale }) {
  const content = getStudyToursContent(locale);
  const contactHref = proposalHref(locale);
  const pdfAvailability = Object.fromEntries(
    content.resources.items.map((item) => [item.pdfPath, isResourcePdfAvailable(item.pdfPath)])
  );

  return (
    <main>
      <PageHero eyebrow={content.heroEyebrow} title={content.heroTitle} subtitle={content.heroSubtitle} description={content.heroDescription} imageSrc="/images/hero-xian-wall.svg" />

      <Section tone="ivory">
        <Container>
          <Title title={content.whatWeProvide.title} />
          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            {content.whatWeProvide.items.map((item) => (
              <CapabilityCard key={item.titleEn} item={item} />
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="navy">
        <Container>
          <Title title={content.bestFor.title} invert />
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {content.bestFor.items.map((item) => (
              <FeatureCard key={item} title={item} />
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="ivory">
        <Container>
          <Title title={content.featuredPrograms.title} />
          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            {content.featuredPrograms.programs.map((program) => (
              <FeatureCard
                key={program.title}
                tone="ivory"
                title={program.title}
                description={program.description}
              />
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="navy">
        <Container>
          <Title title={content.videoStories.title} invert />
          <div className="mt-8 grid gap-5 lg:grid-cols-2">
            {content.videoStories.stories.map((story) => (
              <VideoStoryCard key={story.videoUrl} story={story} />
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="ivory">
        <Container>
          <Title title={content.resources.title} />
          <div className="mt-8 grid gap-4 lg:grid-cols-2">
            {content.resources.items.map((resource) => (
              <ResourceCard
                key={resource.pdfPath}
                resource={resource}
                available={pdfAvailability[resource.pdfPath] ?? false}
              />
            ))}
          </div>
        </Container>
      </Section>

      <Section tone="navy" className="!pb-16 sm:!pb-20">
        <Container>
          <div className="mx-auto max-w-2xl">
            <CTABox
              title={content.finalCta.title}
              description={content.finalCta.description}
              actions={
                <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <ButtonLink href={contactHref} variant="primary">
                    {content.finalCta.contactLabel}
                  </ButtonLink>
                  <ButtonLink href={CONTACT_WHATSAPP_URL} variant="secondary" external>
                    <IconMessage className="mr-1.5 h-4 w-4 shrink-0" />
                    {content.finalCta.whatsappLabel}
                  </ButtonLink>
                  <ButtonLink href={CONTACT_EMAIL_MAILTO} variant="secondary">
                    <IconMail className="mr-1.5 h-4 w-4 shrink-0" />
                    {content.finalCta.emailLabel}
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
