"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { destinationsHref, proposalHref } from "@/lib/public-links";
import { toEnPath, toZhPath } from "@/lib/locale-paths";
import styles from "./HomeNav.module.css";

/** One public navigation, with separate sticky offsets for the home and inner pages. */
export function HomeNav({ isZh, mode = "home" }: { isZh: boolean; mode?: "home" | "page" }) {
  const pathname = usePathname();
  const isHome = mode === "home";
  const menuId = isHome ? "home-mobile-nav" : "public-mobile-nav";
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const prefix = isZh ? "/zh" : "";
  const locale = isZh ? "zh" : "en";
  const inquiry = proposalHref(locale);
  const destinations = destinationsHref(locale);
  const proposal = isZh ? "获取定制方案" : "Request a Proposal";
  const links = [
    ...(!isHome ? [{ href: isZh ? "/zh" : "/", label: isZh ? "首页" : "Home" }] : []),
    { href: destinations, label: isZh ? "目的地" : "Destinations" },
    { href: `${prefix}/products`, label: isZh ? "旅行项目" : "Programs" },
    { href: `${prefix}/cases`, label: isZh ? "真实案例" : "Our Work" },
    { href: `${prefix}/about`, label: isZh ? "关于我们" : "About" },
  ];
  function current(href: string) {
    if (href === destinations && pathname.startsWith(`${prefix}/destinations/`)) return "location";
    if (pathname.replace(/\/$/, "") === href.replace(/\/$/, "")) return "page";
    if (href !== "/" && href !== "/zh" && pathname.startsWith(`${href}/`)) return "location";
    return undefined;
  }
  const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#262626]";
  return <header className={isHome ? `${styles.homeHeader} z-50 -mb-[88px] px-6 pt-7 text-[#262626] sm:px-10 sm:pt-9 lg:-mb-[104px]` : "sticky top-0 z-50 bg-[#F7F7F4]/95 px-4 pb-3 pt-4 text-[#262626] sm:px-8"} style={{ colorScheme: "light" }} onKeyDown={e => { if (e.key === "Escape" && open) { setOpen(false); toggle.current?.focus(); } }}>
    <div className={isHome ? "relative mx-auto w-fit max-w-full" : "mx-auto w-fit max-w-full"}>
      <div className="flex min-h-14 items-center gap-2 rounded-full bg-white/95 p-2 shadow-[0_4px_24px_rgba(38,38,38,0.08)] sm:gap-4 sm:p-3 lg:gap-7 lg:px-5">
        <Link href={isZh ? "/zh" : "/"} className={`flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full sm:gap-2 ${focus}`} aria-label="爱逍遥旅游 Ai Xiaoyao">
          <Image src="/images/logo-aixiaoyao.png" alt="" width={32} height={32} className="h-6 w-6 object-contain sm:h-8 sm:w-8" />
          <span className="flex items-baseline gap-1 sm:gap-1.5"><span className="text-[13px] font-semibold sm:text-lg">爱逍遥旅游</span><span className="text-[8px] font-medium sm:text-[10px]">Ai Xiaoyao</span></span>
        </Link>
        <nav aria-label={isZh ? "主导航" : "Main navigation"} className="hidden items-center gap-5 xl:flex">
          {links.map(link => <Link key={link.href} href={link.href} aria-current={current(link.href)} className={`${styles.navLabel} rounded-full text-[13px] ${focus}`}>{link.label}</Link>)}
        </nav>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-1 whitespace-nowrap text-[10px] sm:text-xs" aria-label={isZh ? "语言切换" : "Language"}>
            <Link href={isHome || pathname === "/xian-food-map" ? "/zh" : toZhPath(pathname)} lang="zh" aria-current={isZh ? "page" : undefined} className={`rounded-sm px-0.5 py-2 ${isZh ? "font-semibold" : "text-[#73736b]"} ${focus}`}>中文</Link>
            <span aria-hidden="true" className="text-[#b4b4ab]">/</span>
            <Link href={isHome ? "/" : toEnPath(pathname)} lang="en" aria-current={!isZh ? "page" : undefined} className={`rounded-sm px-0.5 py-2 ${!isZh ? "font-semibold" : "text-[#73736b]"} ${focus}`}>EN</Link>
          </div>
          <Link href={inquiry} className={`hidden rounded-full brand-primary px-5 py-3 text-xs font-semibold transition-colors  xl:inline-flex ${focus}`}>{proposal}</Link>
          <button ref={toggle} type="button" aria-expanded={open} aria-controls={menuId} aria-label={isZh ? (open ? "关闭菜单" : "打开菜单") : (open ? "Close menu" : "Open menu")} onClick={() => setOpen(!open)} className={`inline-flex h-9 w-9 items-center justify-center rounded-full bg-[#F7F7F4] xl:hidden ${focus}`}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d={open ? "M6 6l12 12M18 6L6 18" : "M4 8h16M4 16h16"} /></svg>
          </button>
        </div>
      </div>
      <nav id={menuId} aria-label={isZh ? "移动端导航" : "Mobile navigation"} hidden={!open} className={`mt-3 rounded-3xl bg-white p-4 shadow-sm xl:hidden ${isHome ? "absolute inset-x-0 top-full max-h-[calc(100dvh-118px)] overflow-y-auto overscroll-contain" : ""}`}>
        {links.map(link => <Link key={link.href} href={link.href} aria-current={current(link.href)} onClick={() => setOpen(false)} className={`${styles.navLabel} ${styles.mobileLabel} block rounded-xl px-3 py-3 text-sm hover:bg-[#F7F7F4] ${focus}`}>{link.label}</Link>)}
        <Link href={inquiry} onClick={() => setOpen(false)} className={`mt-2 block rounded-full brand-primary px-4 py-3 text-center text-sm font-semibold ${focus}`}>{proposal}</Link>
      </nav>
    </div>
  </header>;
}
