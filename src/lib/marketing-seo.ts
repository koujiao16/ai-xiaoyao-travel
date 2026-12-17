import type { Metadata } from "next";
import { localePath, type SiteLocale } from "./locale-paths";

export const siteOrigin = "https://travelxiaoyao.com";
type Localized = readonly [titleZh: string, descriptionZh: string, titleEn: string, descriptionEn: string];

export const publicPages = {
  "/": ["爱逍遥旅游 · 中国入境地接服务", "为海外旅行社、学校和企业协调中国入境团队、研学与会奖旅行。", "Xiaoyao Travel · China Inbound DMC", "China inbound destination management company and travel trade partner for overseas agencies, schools and corporate groups."],
  "/privacy": ["邮件订阅隐私政策", "了解爱逍遥如何记录订阅同意、确认及退订。", "Newsletter Privacy Policy", "How Xiaoyao Travel handles newsletter consent, confirmation and unsubscribe records."],
  "/about": ["关于爱逍遥旅游", "了解爱逍遥的四地自营团队、车辆资源、合同服务标准和合作方式。", "About Xiaoyao Travel", "Meet our four destination teams and learn how we handle transport, operations and service commitments."],
  "/cases": ["真实接待案例", "查看爱逍遥大型奖励旅游团、研学团队和高端商务接待案例。", "Our Work", "See how Xiaoyao Travel has supported incentive groups, school study tours and VIP arrivals."],
  "/destinations/shaanxi": ["陕西目的地接待", "探索陕西旅行线路、特色体验与西安本地接待。", "Shaanxi & Xi’an DMC Services", "Explore Shaanxi journeys, specialist experiences and ground services in Xi’an."],
  "/destinations/henan": ["河南目的地接待", "探索洛阳、登封、开封及安阳文化体验与郑州团队接待。", "Henan DMC Services", "Explore Henan’s cultural journeys and group reception coordinated from Zhengzhou."],
  "/destinations/northeast": ["中国东北目的地接待", "由哈尔滨与长春团队协调吉林、黑龙江四季线路、研学和跨区域交通。", "Northeast China DMC Services", "Discover journeys in Heilongjiang and Jilin, coordinated by Harbin and Changchun teams."],
  "/products": ["旅行项目与产品目录", "查看中国联线、研学、会奖及其他团队接待方案。", "China Travel Programmes", "Browse multi-city journeys, study tours, incentive trips and China ground services."],
  "/products/classic-china-routes": ["中国经典线路", "查看适合入境团队的中国多城线路。", "Classic China Routes", "Explore multi-city itineraries for inbound groups."],
  "/products/corporate-mice": ["企业会奖旅行", "为企业团队协调奖励旅行、活动与酒店交通。", "China Incentive Travel", "Plan corporate and incentive programmes with local event, hotel and transport coordination."],
  "/products/cruise-groups": ["邮轮团队接待", "了解邮轮团队岸上游览与目的地交通协调。", "Cruise Group Services", "Explore shore visits and destination transport for cruise groups."],
  "/products/custom-china-routes": ["中国定制线路", "按目的地、交通与团队需求规划中国定制线路。", "Custom China Routes", "Plan a tailor-made China itinerary around your group and destinations."],
  "/products/destination-products": ["目的地旅行产品", "按省份探索中国目的地团队线路。", "Destination Programmes", "Explore region-specific travel programmes in China."],
  "/products/inbound-groups": ["入境团队接待", "为海外旅行社和团体协调中国入境旅行。", "Inbound Groups", "China ground services for overseas travel agencies and groups."],
  "/products/special-interest-travel": ["主题旅行", "按主题与团队兴趣规划中国地接体验。", "Special-interest Travel", "Plan a China programme around your group’s specialist interests."],
  "/products/study-tours": ["中国研学旅行", "为学校和机构安排文化参访和研学旅行。", "China Educational Tours", "Plan cultural visits and study tours for schools and institutions."],
  "/image-attributions": ["图片来源与许可", "查看爱逍遥官网的图片署名和许可信息。", "Image Credits & Licences", "See credits and licences for images used on Xiaoyao Travel."],
  "/xian-food-map": ["西安美食地图", "探索西安特色餐饮、饮食提示和位置。", "Xi’an Food Map", "Explore regional dining in Xi’an with locations and practical tips."],
} as const satisfies Record<string, Localized>;

export function languageUrls(path: string, paired = true) {
  return paired ? { en: siteOrigin + path, "zh-CN": siteOrigin + localePath(path, "zh"), "x-default": siteOrigin + path } : undefined;
}

export function marketingMetadata(path: string, locale: SiteLocale, title: string, description: string, paired = true): Metadata {
  const canonical = siteOrigin + localePath(path, locale);
  return {
    title, description, alternates: { canonical, languages: languageUrls(path, paired) },
    openGraph: {
      title, description, url: canonical, siteName: "Xiaoyao Travel", type: "website",
      locale: locale === "zh" ? "zh_CN" : "en",
      images: [{ url: siteOrigin + "/images/xiaoyao-social.jpg", width: 1200, height: 630, alt: "Xiaoyao Travel · China Inbound DMC" }],
    },
  };
}

export function pageMetadata(path: keyof typeof publicPages, locale: SiteLocale): Metadata {
  const [zh, zhDescription, en, enDescription] = publicPages[path];
  return marketingMetadata(path, locale, locale === "zh" ? zh : en, locale === "zh" ? zhDescription : enDescription, path !== "/xian-food-map");
}
