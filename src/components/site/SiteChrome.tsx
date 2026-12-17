"use client";

import { usePathname } from "next/navigation";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteNav } from "@/components/site/SiteNav";
import { isInternalToolPath } from "@/lib/site-route-scope";
import { getSiteLocale } from "@/lib/locale-paths";
import styles from "./MarketingTheme.module.css";
import interactions from "./MarketingInteraction.module.css";
import typography from "./MarketingTypography.module.css";
import "./fonts/faces.css";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const locale = getSiteLocale(pathname);
  const hideChrome = pathname.startsWith("/admin") || pathname.startsWith("/xingcheng");

  if (hideChrome) {
    return <>{children}</>;
  }

  if (pathname === "/" || pathname === "/zh" || pathname === "/zh/") {
    return <div className={`${interactions.scope} ${typography.publicSite} ${typography.home} bg-[#F7F7F4]`} data-language={locale} lang={locale === "zh" ? "zh-CN" : "en"}><SiteNav />{children}<SiteFooter /></div>;
  }

  if (isInternalToolPath(pathname)) {
    return <><SiteNav />{children}<SiteFooter /></>;
  }

  return (
    <div className={`${styles.page} ${interactions.scope} ${typography.publicSite}`} data-marketing-page="true" data-language={locale} lang={locale === "zh" ? "zh-CN" : "en"}>
      <SiteNav />
      <div className={`${styles.content} ${typography.inner}`}>{children}</div>
      <SiteFooter />
    </div>
  );
}
