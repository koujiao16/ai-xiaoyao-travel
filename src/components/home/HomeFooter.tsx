import { destinationsHref, proposalHref } from "@/lib/public-links";
import rhythm from "@/components/site/MarketingRhythm.module.css";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { CONTACT_EMAIL, CONTACT_EMAIL_MAILTO, CONTACT_WHATSAPP_DISPLAY, CONTACT_WHATSAPP_URL } from "@/lib/contact";
import { getHomeOfficeLocations } from "@/lib/office-locations";
import { homeContentEn, homeContentZh } from "@/lib/home-content";
import { localePath, type SiteLocale } from "@/lib/locale-paths";
import { zhFooter } from "@/lib/zh/nav";
import { FooterQrCards } from "./FooterQrCards";

export function HomeFooter({ locale }: { locale: SiteLocale }) {
  const isZh = locale === "zh";
  const offices = getHomeOfficeLocations(locale);
  const copy = isZh ? homeContentZh : homeContentEn;
  const links = isZh ? zhFooter.links : [
    { href: "/", label: "Home" }, { href: destinationsHref("en"), label: "Destinations" },
    { href: "/products", label: "Products" }, { href: "/cases", label: "Cases" },
    { href: "/about", label: "About" }, { href: proposalHref("en"), label: "Request a Proposal" },
  ];
  const focus = "rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#262626]";
  return <footer id="company-footer" className={`${rhythm.module} bg-white text-[#262626]`} style={{ colorScheme: "light" }}>
    <Container>
      <div className="grid gap-10 lg:grid-cols-[1.4fr_0.65fr_1fr] lg:gap-14">
        <div className="min-w-0">
          <Link href={localePath("/", locale)} className={`inline-flex flex-wrap items-center gap-2 ${focus}`}>
            <Image src="/images/logo-aixiaoyao.png" alt="" width={36} height={36} className="object-contain" />
            <span className="text-xl font-semibold">爱逍遥旅游</span><span className="text-xs font-medium">Ai Xiaoyao</span>
          </Link>
          <p className="mt-4 text-sm font-medium">Xiaoyao Travel</p>
          <p className="mt-2 max-w-md text-sm leading-relaxed text-[#62625d]">{isZh ? zhFooter.tagline : "China B2B DMC & Operations · Four Self-operated Destinations"}</p>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-[#62625d]">{copy.hero.badge}</p>
        </div>
        <div>
          <h2 className="text-xs font-medium tracking-widest text-[#62625d]">{isZh ? "导航" : "NAVIGATION"}</h2>
          <nav aria-label={isZh ? "页脚导航" : "Footer navigation"} className="mt-4 grid gap-1 text-sm">{links.map(link => <Link key={link.href} href={link.href} className={`w-fit py-2 hover:underline ${focus}`}>{link.label}</Link>)}</nav>
        </div>
        <div className="min-w-0">
          <h2 className="text-xs font-medium tracking-widest text-[#62625d]">{isZh ? "商务联系" : "CONTACT"}</h2>
          <div className="mt-4 grid gap-4 text-sm">
            <a href={CONTACT_EMAIL_MAILTO} className={`w-fit break-all py-2 hover:underline ${focus}`}>{CONTACT_EMAIL}</a>
            <a href={CONTACT_WHATSAPP_URL} target="_blank" rel="noopener noreferrer" className={`w-fit py-2 hover:underline ${focus}`}>WhatsApp · {CONTACT_WHATSAPP_DISPLAY}</a>
          </div>
        </div>
      </div>
      <div className="mt-10 border-t border-[#262626]/10 pt-8"><FooterQrCards isZh={isZh} /></div>
      <section aria-labelledby="footer-office-heading" className="mt-10 border-t border-[#262626]/10 pt-8">
        <h2 id="footer-office-heading" className="text-lg font-medium">{offices.title}</h2>
        {offices.categories.map((category, i) => <div key={category.label} className="mt-6">
          <h3 className="text-sm font-medium text-[#62625d]">{category.label}</h3>
          <div className={`mt-4 grid gap-6 ${i === 0 ? "sm:grid-cols-2 lg:grid-cols-4" : "max-w-md"}`}>
            {category.offices.map(office => <div key={office.city} className="min-w-0"><h4 className="text-sm font-medium">{office.city}</h4><address className="mt-2 break-words text-sm not-italic leading-relaxed text-[#62625d]">{office.address}</address></div>)}
          </div>
        </div>)}
      </section>
      <div className="mt-10 flex flex-col gap-3 border-t border-[#262626]/10 pt-6 text-xs leading-relaxed text-[#62625d] sm:flex-row sm:justify-between">
        <p>{isZh ? `© ${new Date().getFullYear()} Xiaoyao Travel 逍遥旅游。保留所有权利。` : `© ${new Date().getFullYear()} Xiaoyao Travel. All rights reserved.`}</p>
        <Link href={localePath("/image-attributions", locale)} className={`w-fit hover:underline ${focus}`}>{isZh ? "图片来源" : "Image credits"}</Link>
      </div>
    </Container>
  </footer>;
}
