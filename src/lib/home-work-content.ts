import { localePath, type SiteLocale } from "./locale-paths";

export const homeWorkContent = {
  zh: { title: "真实接待案例", subtitle: "真实团队，专业执行。" },
  en: { title: "Our Work", subtitle: "Real journeys. Real operations." },
};

export const workCases = {
  "malaysia-incentive": {
    clips: ["malaysia-incentive"],
    zh: {
      title: "400人马来西亚奖励旅游团",
      caseTitle: "马来西亚400人企业奖励团",
      description: "大型团队接待与活动执行",
      detail: "为来自马来西亚的400人企业奖励旅游团安排团队接待、协调团队行程及执行目的地活动。",
    },
    en: {
      title: "400 Guests. One Seamless Experience.",
      caseTitle: "400-Guest Incentive Group from Malaysia",
      description: "Malaysia Incentive Group · Large-Scale Event Operations",
      detail: "Group reception, itinerary coordination and on-the-ground event delivery for a 400-guest corporate incentive group from Malaysia.",
    },
  },
  "study-tour": {
    clips: ["study-tour"],
    zh: {
      title: "课堂之外的研学体验",
      caseTitle: "北京—西安300+人研学团队",
      description: "300余人研学团队 · 研学旅行接待",
      detail: "为300余人的研学团队提供北京至西安的跨城接待与行程协调。",
    },
    en: {
      title: "Learning Beyond the Classroom",
      caseTitle: "Beijing–Xi'an Educational Tour for 300+ Students",
      description: "300+ Participants · Educational Study Tour",
      detail: "On-the-ground reception and cross-city coordination for more than 300 participants travelling from Beijing to Xi’an.",
    },
  },
  "vip-departure": {
    clips: ["vip-reception", "vip-departure"],
    zh: {
      title: "每一次抵达，都值得用心",
      caseTitle: "高端精品团队接待",
      description: "高端商务接机 · 专业车队服务",
      detail: "同一精品团队的机场接机和出发安排，涵盖到达衔接与车队协调。",
    },
    en: {
      title: "Every Arrival Matters",
      caseTitle: "Premium Private Group Reception",
      description: "VIP Airport Reception & Premium Fleet",
      detail: "Airport arrival and departure arrangements for the same premium group, including reception and fleet coordination.",
    },
  },
} as const;

export type WorkCaseId = keyof typeof workCases;
export const workCaseCover = (id: WorkCaseId) => `/images/our-work/${id}.jpg`;
export const workCaseHref = (locale: SiteLocale, id?: WorkCaseId) =>
  localePath("/cases", locale) + (id ? `#case-${id}` : "");
