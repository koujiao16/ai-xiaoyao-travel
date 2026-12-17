import { proposalHref, fleetHref } from "@/lib/public-links";
import rhythm from "@/components/site/MarketingRhythm.module.css";
import { pageMetadata } from "@/lib/marketing-seo";
import { ButtonLink } from "@/components/ui/Button";
import { OurWork } from "@/components/home/OurWork";
import { Container } from "@/components/ui/Container";

export const metadata = pageMetadata("/cases", "en");

export default function CasesPage() {
  return <main>
    <Container className="pt-12 sm:pt-16">
      <h1 className="text-4xl text-[#183c43] sm:text-6xl">Group Operations in Practice</h1>
    </Container>
    <OurWork locale="en" details />
    <div className={rhythm.module}><Container className="flex flex-wrap gap-3">
      <ButtonLink href={fleetHref("en")} variant="secondaryDark">Fleet & Operations</ButtonLink>
      <ButtonLink href={proposalHref("en")} variant="primary">Discuss Group Operations</ButtonLink>
    </Container></div>
  </main>;
}
