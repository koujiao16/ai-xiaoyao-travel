import { destinationsHref, proposalHref } from "@/lib/public-links";
export const zhNav = [
  { href: "/zh", label: "首页" },
  { href: destinationsHref("zh"), label: "目的地" },
  { href: "/zh/products", label: "产品体系" },
  { href: "/zh/cases", label: "案例" },
  { href: "/zh/about", label: "关于我们" },
  { href: proposalHref("zh"), label: "获取定制方案" },
] as const;

export const zhCta = "获取方案";

export const zhFooter = {
  brand: "Xiaoyao Travel 逍遥旅游",
  tagline: "中国 B2B 目的地管理与旅游运营服务商 · 四大自营目的地",
  links: [
    { href: destinationsHref("zh"), label: "目的地" },
    { href: "/zh/products", label: "产品体系" },
    { href: "/zh/cases", label: "案例" },
    { href: "/zh/about", label: "关于我们" },
    { href: proposalHref("zh"), label: "获取定制方案" },
  ],
  emailLabel: "邮箱",
  whatsappLabel: "WhatsApp",
} as const;
