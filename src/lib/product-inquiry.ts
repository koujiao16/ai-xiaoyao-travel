import { CONTACT_WHATSAPP_URL } from "./contact";
import type { SiteLocale } from "./locale-paths";
import { siteOrigin } from "./marketing-seo";

export type InquiryDetails = { date?: string; group?: string; hotel?: string; requests?: string };

export function buildProductInquiryUrl(title: string, pathname: string, values: InquiryDetails, locale: SiteLocale) {
  const page = new URL(siteOrigin);
  page.pathname = pathname;
  const zh = locale === "zh";
  const value = (part?: string) => part?.trim() || (zh ? "待确认" : "To be confirmed");
  const message = zh ? [
    "您好，我想咨询这条线路的团队接待方案。",
    `产品：${title}`, `页面：${page.href}`, `出行日期：${value(values.date)}`,
    `团队人数：${value(values.group)}`, `酒店偏好：${value(values.hotel)}`, `其他需求：${value(values.requests)}`,
  ] : [
    "Hello Xiaoyao Travel, I would like to plan this trip.",
    `Product: ${title}`, `Page: ${page.href}`, `Travel date: ${value(values.date)}`,
    `Group size: ${value(values.group)}`, `Hotel preference: ${value(values.hotel)}`, `Special requests: ${value(values.requests)}`,
  ];
  return `${CONTACT_WHATSAPP_URL}?text=${encodeURIComponent(message.join("\n"))}`;
}
