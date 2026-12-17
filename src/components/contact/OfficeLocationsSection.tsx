import rhythm from "@/components/site/MarketingRhythm.module.css";
import { Title } from "@/components/ui/Title";
import {
  OFFICE_LOCATIONS,
  officeLocationsSectionCopy,
} from "@/lib/office-locations";
import type { SiteLocale } from "@/lib/locale-paths";

export function OfficeLocationsSection({ locale }: { locale: SiteLocale }) {
  const copy = officeLocationsSectionCopy[locale];

  return (
    <>
      <hr aria-hidden="true" className={rhythm.separator} />
      <Title title={copy.title} description={copy.description} />

      <div className={`${rhythm.body} grid gap-4 sm:grid-cols-2 xl:grid-cols-3`}>
        {OFFICE_LOCATIONS.map((office) => {
          const content = locale === "zh" ? office.zh : office.en;

          return (
            <article
              key={office.slug}
              className="flex h-full flex-col rounded-xl2 border border-[var(--marketing-border)] bg-[#fffaf0] p-6 shadow-[var(--marketing-shadow)]"
            >
              <p className="text-[10px] font-medium tracking-[0.16em] uppercase text-[color:var(--marketing-muted)]">
                {content.typeLabel}
              </p>
              <h3 className="mt-3 text-base font-semibold tracking-tightish text-[color:var(--marketing-muted)]">
                {content.name}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[color:var(--marketing-muted)]">
                {content.address}
              </p>
            </article>
          );
        })}
      </div>
    </>
  );
}
