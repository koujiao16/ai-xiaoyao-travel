import { proposalHref, fleetHref } from "@/lib/public-links";
import rhythm from "@/components/site/MarketingRhythm.module.css";
import { pageMetadata } from "@/lib/marketing-seo";
import { ButtonLink } from "@/components/ui/Button";
import { OurWork } from "@/components/home/OurWork";
import { Container } from "@/components/ui/Container";

export const metadata = pageMetadata("/cases", "zh");

export default function CasesPage() {
  return <main>
    <Container className="pt-12 sm:pt-16">
      <h1 className="text-4xl text-[#183c43] sm:text-6xl">团队接待实录</h1>
    </Container>
    <OurWork locale="zh" details />
    <div className={rhythm.module}><Container className="flex flex-wrap gap-3">
      <ButtonLink href={fleetHref("zh")} variant="secondaryDark">车辆与地接运营</ButtonLink>
      <ButtonLink href={proposalHref("zh")} variant="primary">咨询团队接待</ButtonLink>
    </Container></div>
  </main>;
}
