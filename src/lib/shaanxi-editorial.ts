import { getShaanxiSignature } from "./shaanxi-signature";
import type { ServiceItem } from "@/components/products/heritage/TripServiceStandards";
import { workCaseCover, workCaseHref, workCases } from "./home-work-content";
import { imageApprovals } from "./public-attractions/approvals";
import { attractionImageAttributions } from "./image-attributions";
import { localePath, type SiteLocale } from "./locale-paths";

type Text = readonly [zh: string, en: string];
type Photo = { src: string; alt: Text; position?: string };
const asset = (slug: string) => attractionImageAttributions.find(photo => photo.id === slug)!;
const copy = (locale: SiteLocale) => (text: Text) => text[locale === "zh" ? 0 : 1];

const attractionEntries: { slug: string; description: Text; itinerary?: boolean; position?: string }[] = [
  { slug: "terracotta", description: ["走进临潼俑坑，从军阵和陶俑了解秦代历史。", "Visit the Lintong excavation pits to explore Qin history through the ranks of terracotta figures."], itinerary: true, position: "45% center" },
  { slug: "city-wall", description: ["沿明城墙看古都街巷与今日西安相接。", "Follow the Ming city wall where the old streets meet modern Xi’an."], itinerary: true, position: "32% 48%" },
  { slug: "hukou", description: ["从陕西宜川一侧观赏黄河在峡谷中奔流。", "See the Yellow River rush through the gorge from the Yichuan side in Shaanxi."], itinerary: true },
  { slug: "everbright-city", description: ["入夜后感受西安的唐风街区和灯光景观。", "Explore Xi’an’s Tang-inspired streets and evening illuminations."], itinerary: true },
  { slug: "baota-mountain", description: ["在延安登临宝塔山，感受山城风貌。", "Discover the hilltop pagoda and Yan’an’s mountain-city setting."], itinerary: true, position: "38% center" },
];

const experiences: { title: Text; description: Text; photo: Photo; caption?: Text; creditSlug?: string; href?: string }[] = [
  { title: ["地方美食", "Local Cuisine"], description: ["从陕西面食、小吃到地方风味餐，按团队口味和饮食要求安排。", "Explore Shaanxi noodles, street snacks and regional meals, with group tastes and dietary needs in mind."],
    photo: { src: "/images/xian-food-map/fumiao-04.jpg", alt: ["西安福苗小骆驼的烧烤菜品", "Grilled dishes at Fumiao Xiao Luotuo BBQ in Xi’an"], position: "center 58%" }, href: "/xian-food-map" },
  { title: ["文化体验", "Cultural Experiences"], description: ["将汉服妆造与古都漫游、传统文化讲解组合进团队行程。", "Pair Hanfu styling with walks through the historic city and guided cultural interpretation."],
    photo: { src: asset("huaqing").imageSrc, alt: ["华清宫实景", "Photograph of Huaqing Palace"] }, creditSlug: "huaqing" },
  { title: ["研学旅行", "Educational Travel"], description: ["围绕历史遗址和博物馆组织讲解，根据学生年龄和学习目标安排。", "Build guided visits around historical sites and museums, with activities suited to student ages and learning goals."],
    photo: { src: "/images/our-work/study-tour.jpg", alt: ["在已公开研学案例中的现场讲解", "Guided learning in the published study-tour case"] } },
  { title: ["文化演艺", "Cultural Performances"], caption: ["配图：大唐不夜城夜景。", "Pictured: Great Tang All Day Mall at night."], description: ["可协调西安千古情等特色演出，场次、席位和安排以确认方案为准。", "Ask us to coordinate a production such as Xi’an Eternal Love. Show times and seating are confirmed with your programme."],
    photo: { src: asset("everbright-city").imageSrc, alt: ["大唐不夜城夜景", "Evening scene at Great Tang All Day Mall"] }, creditSlug: "everbright-city" },
];

const serviceEntries: { icon: ServiceItem["icon"]; title: Text; description: Text }[] = [
  { icon: "badge", title: ["专业导游协调", "Guide Coordination"], description: ["按团型确认语种、讲解主题和服务资质。", "Confirm languages, guiding topics and credentials for the group."] },
  { icon: "bus", title: ["旅游车辆安排", "Group Transport"], description: ["按人数、行李和路线核对车辆和接送安排。", "Match vehicles and transfers to the party size, luggage and route."] },
  { icon: "clipboard", title: ["酒店及餐饮质量管理", "Hotels & Dining"], description: ["核对入住安排、团队餐饮及特殊饮食需求。", "Check rooming arrangements, group meals and dietary requirements."] },
  { icon: "shield", title: ["随车关怀与应急准备", "Onboard & Contingency Planning"], description: ["逐团确认随车用品及紧急联络方式。", "Agree onboard supplies and emergency contacts for each group."] },
  { icon: "compass", title: ["行程执行与质量回访", "On-tour Delivery & Follow-up"], description: ["统筹本地行程，约定现场沟通和行后反馈。", "Coordinate local delivery and agree how to handle updates and post-trip feedback."] },
  { icon: "speech", title: ["定制接待方案", "Tailored Ground Services"], description: ["根据旅行社、学校和企业的实际需求细化接待方案。", "Tailor ground arrangements to the needs of travel partners, schools and companies."] },
];

export function getDestinationServices(locale: SiteLocale) {
  const t = copy(locale);
  return serviceEntries.map(({ icon, title, description }) => ({ icon, title: t(title), description: t(description) }));
}

const productId = "shaanxi-henan-heritage-8d";

export function getShaanxiEditorial(locale: SiteLocale) {
  const t = copy(locale);
  const wall = asset("city-wall");
  return {
    slug: "shaanxi",
    signature: getShaanxiSignature(locale),
    officeSlug: "xian",
    destinationName: t(["陕西", "Shaanxi"]),
    featuredProducts: [productId],
    hero: {
      eyebrow: t(["DISCOVER SHAANXI", "Discover Shaanxi"]),
      title: t(["陕西 · 千年文明的回响", "Echoes of an Ancient Civilization"]),
      description: t(["从秦汉帝国到盛唐长安，探索中国历史与文化的深处。", "From the legacy of the Qin and Han dynasties to the grandeur of Tang-era Chang’an, discover the rich history and culture of China."]),
      action: t(["探索陕西产品", "Explore Shaanxi Journeys"]),
      src: wall.imageSrc, alt: t([wall.nameZh, wall.nameEn]), credit: wall,
    },
    operations: {
      title: t(["深耕陕西，本地接待", "Your Local Partner in Shaanxi"]),
      introduction: t(["爱逍遥以西安为陕西本地运营基地，为海外旅行社、学校及企业提供中国入境团队接待与目的地执行服务。", "Our Xi’an operations team delivers inbound ground services in Shaanxi for overseas travel companies, schools and corporate groups."]),
      services: [
        t(["西安本地团队负责接送、导游协调及现场执行", "Xi’an-based team for transfers, guide coordination and on-site operations"]),
        t(["协调海外团队、研学旅行及企业会奖接待", "Reception for inbound, study and corporate incentive groups"]),
        t(["按团队需求定制线路，核对接待安排并跟进质量", "Custom itineraries, confirmed ground arrangements and quality follow-up"]),
      ],
      src: "/images/products/shaanxi-henan/fleet/departure.webp",
      alt: t(["爱逍遥接待案例中的车队出发场景", "Vehicles departing on a Xiaoyao reception assignment"]),
      caption: t(["爱逍遥团队接待实拍，车型以确认方案为准。", "Xiaoyao reception footage. Vehicles are confirmed for each group."]),
    },
    journeysTitle: t(["精选陕西旅程", "Curated Shaanxi Journeys"]),
    journeysDescription: t(["从陕西出发，串联古都与山河。", "Journey from Shaanxi through ancient capitals and remarkable landscapes."]),
    placesTitle: t(["探索陕西", "Places to Explore"]),
    placesDescription: t(["从秦代遗址到黄河峡谷，读懂陕西的不同面貌。", "From Qin-era heritage to the Yellow River gorge, discover the different faces of Shaanxi."]),
    places: attractionEntries.flatMap(({ slug, description, itinerary, position }) => {
      const approval = imageApprovals.find(item => item.slug === slug);
      if (!approval) return [];
      const photo = asset(slug);
      return [{ id: approval.id, title: t([photo.nameZh, photo.nameEn]), description: t(description), position,
        journeyHref: itinerary ? localePath(`/products/${productId}`, locale) : undefined }];
    }),
    experiencesTitle: t(["不一样的陕西体验", "Experience Shaanxi Differently"]),
    experiences: experiences.map(({ title, description, photo, href, creditSlug, caption }) => ({
      title: t(title), description: t(description), src: photo.src, alt: t(photo.alt), position: photo.position,
      href, caption: caption ? t(caption) : undefined, credit: creditSlug ? asset(creditSlug) : undefined,
    })),
    casesTitle: t(["真实旅程，真实接待", "Our Work in Shaanxi"]),
    casesDescription: t(["已核实包含西安接待的团队案例。", "Selected programmes with confirmed ground operations in Xi’an."]),
    cases: [
      { id: "malaysia-incentive" as const, label: ["西安站接待与奖励旅游活动", "Xi’an reception and incentive event"] as Text },
      { id: "study-tour" as const, label: ["北京与西安研学线路", "Beijing and Xi’an study programme"] as Text },
    ].map(({ id, label }) => ({
      title: workCases[id][locale].title,
      description: workCases[id][locale].description,
      src: workCaseCover(id),
      routeLabel: t(label),
      href: workCaseHref(locale, id),
    })),
    servicesTitle: t(["值得信赖的陕西地接伙伴", "Your Trusted DMC Partner in Shaanxi"]),
    services: getDestinationServices(locale),
  };
}
