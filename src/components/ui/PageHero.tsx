import { Container } from "@/components/ui/Container";
import { PageHeroImage } from "@/components/ui/PageHeroImage";

import type { ReactNode } from "react";

export function PageHero({ eyebrow, title, description, subtitle, media, imageSrc, imageAlt }: {
  eyebrow: string; title: string; description: string; subtitle?: string; imageSrc?: string; imageAlt?: string; media?: ReactNode;
}) {
  return <section className="border-b border-[var(--marketing-border,#dfe4dc)] bg-[var(--marketing-bg,#F7F7F4)] text-[color:var(--marketing-text,#262626)]">
    <Container className="grid items-center gap-8 py-12 sm:py-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-14">
      <div className="max-w-3xl"><p className="text-xs font-medium uppercase tracking-[0.2em] text-[#087d70]">{eyebrow}</p><h1 className="mt-4 font-[family-name:var(--marketing-editorial,var(--font-display))] text-4xl font-medium leading-tight tracking-tight sm:text-5xl">{title}</h1>{subtitle && <p className="mt-4 text-lg font-medium text-[#41594e]">{subtitle}</p>}<p className="mt-5 text-base leading-relaxed text-[color:var(--marketing-muted,#626b63)] sm:text-lg">{description}</p></div>
      <div className="relative aspect-[16/10] overflow-hidden rounded-[22px] bg-gradient-to-br from-[#e0eceb] to-[#b7d0d4]"><PageHeroImage key={imageSrc} src={imageSrc} alt={imageSrc ? imageAlt ?? title : ""} />{media}</div>
    </Container>
  </section>;
}
