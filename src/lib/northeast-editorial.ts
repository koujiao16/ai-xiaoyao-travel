import type { ServiceItem } from "@/components/products/heritage/TripServiceStandards";
import { attractionImageAttributions } from "./image-attributions";
import type { SiteLocale } from "./locale-paths";

type Text = readonly [zh: string, en: string];

const programmes = [
  ["jilin-premium-5d", ["Visit Changbai Mountain, Tumen and Yanji in one itinerary.", "Pair border sightseeing with Korean Chinese folk culture."]],
  ["sanjiang-yanji-6d", ["Explore the headwaters landscape around Changbai Mountain.", "Discover Korean Chinese customs and everyday food culture in Yanji."]],
  ["changbai-holiday-5d", ["Stay at Huamei Resort near Changbai Mountain.", "Spend time exploring the scenery of Changbai Mountain’s North Slope."]],
  ["forest-oxygen-5d", ["Explore the forests of the Tangwang River area in Yichun.", "See the volcanic landscape and mineral springs of Wudalianchi."]],
] as const;

const experiences = [
  {
    id: "winter-sports", title: ["冰雪运动体验", "Snow & Ice Sports"], category: ["冬季户外", "Winter outdoors"],
    about: ["围绕亚布力滑雪或室内冰上项目，为不同水平的团队安排体验节奏。", "Build a winter visit around skiing in Yabuli or a suitable indoor ice activity."],
    logistics: ["雪场开放、装备、教练及强度按季节、天气和年龄确认。", "Check snow conditions, equipment, instructors and activity level for the season and the group."],
    audience: ["亲子、学校及精品小团", "Families, schools and small groups"],
    alt: ["亚布力雪道上的滑雪者", "A skier on the slopes in Yabuli"],
    source: "哈尔滨冰雪季启幕 亚布力滑雪场开板.webm", author: "中国新闻社 / China News Service", license: "by/4.0", frame: "00:58",
  },
  {
    id: "winter-fishing", title: ["东北传统冬捕", "Traditional Winter Fishing"], category: ["季节民俗", "Seasonal traditions"],
    about: ["以吉林松原查干湖为线索，了解冰下拉网、渔猎技艺和冬季习俗。", "Explore ice-net fishing and winter customs through the traditions of Chagan Lake in Songyuan, Jilin."],
    logistics: ["观摩日期、开放区域及冰面通行以当地通知和安全安排为准。", "Viewing dates and access depend on local notices, ice conditions and safety arrangements."],
    audience: ["民俗团、摄影小团", "Cultural and photography groups"],
    alt: ["查干湖冬捕现场的拉网捕鱼", "Net fishing during the Chagan Lake winter harvest"],
    source: "2018年12月28日 吉林查干湖冬捕启幕 数万人围观“冰湖腾鱼”盛景.webm", author: "中国新闻网 / China News Service", license: "by/3.0", frame: "01:25",
  },
  {
    id: "forest", title: ["森林生态探索", "Forest Ecology"], category: ["自然观察", "Nature observation"],
    about: ["沿长白山或伊春的开放步道，观察林地、溪流与季节变化。", "Observe forest habitats, streams and seasonal change along open trails in Changbai or Yichun."],
    logistics: ["按体力与路况选择路线，入园及保护区规则逐团核对。", "Match trails to group ability and local conditions, and verify protected-area access."],
    audience: ["自然爱好者、亲子及学校", "Nature enthusiasts, families and schools"],
    alt: ["长白山溪谷与瀑布", "Valley streams and waterfalls in the Changbai Mountains"],
    source: "The Scenery of Changbai Mountain.jpg", author: "KittyFetch", license: "by/4.0",
  },
  {
    id: "volcano", title: ["火山地质探索", "Volcanic Landscapes"], category: ["地质观察", "Geology in the field"],
    about: ["在五大连池等地观察火山岩与熔岩地貌，理解地形与自然环境的关系。", "Read the traces of volcanic activity in the lava rock and landforms of Wudalianchi."],
    logistics: ["以开放游览区作观察，避免接触或采集地质样本。", "Use open visitor routes and observe geological material in place."],
    audience: ["学校、自然地理兴趣团", "Schools and geography groups"],
    alt: ["游客沿五大连池老黑山下的栈道观察火山岩地貌", "Visitors on a boardwalk through the lava landscape below Laoheishan, Wudalianchi"],
    source: "老黑山下的步行栈道 - panoramio.jpg", author: "George Wenn", license: "by-sa/3.0",
  },
  {
    id: "folklore", title: ["朝鲜族民俗体验", "Korean Chinese Folk Culture"], category: ["延边生活文化", "Yanbian life and traditions"],
    about: ["从延吉服饰、饮食和日常礼俗切入，按兴趣安排民俗参访。", "Explore Yanji’s Korean Chinese heritage through clothing, food and everyday customs."],
    logistics: ["服饰体验、讲解及拍摄规则以场地和团队需求确认。", "Agree on clothing activities, interpretation and photography rules before the visit."],
    audience: ["文化团、亲子及企业团队", "Cultural groups, families and corporate groups"],
    alt: ["游客在延吉朝鲜族民俗园体验传统服饰", "Visitors in traditional clothing at the China Korean Folk Park in Yanji"],
    source: "Tourists wearing Korean costumes at China Korean Folk Park.jpg", author: "EditQ", license: "by-sa/4.0",
  },
  {
    id: "border", title: ["边境文化探索", "Borderland Culture"], category: ["图们与珲春", "Tumen and Hunchun"],
    about: ["从图们江沿岸或珲春开放观景点，了解边境城市的地理与生活。", "Explore the geography and daily life of border cities from open viewpoints in Tumen or Hunchun."],
    logistics: ["按开放范围、证件与拍摄规定策划，行程以境内参访为主。", "Plan around access, ID and photography rules, with visits on the Chinese side."],
    audience: ["地理兴趣团、文化小团", "Geography and small cultural groups"],
    alt: ["从图们市望向图们江边境桥", "A view across the Tumen River border bridge from Tumen"],
    source: "Bridge of Tumen City.jpg", author: "Prince Roy", license: "by/2.0",
  },
  {
    id: "industry", title: ["工业科技研学", "Industry & Technology Studies"], category: ["汽车与工程", "Automotive and engineering"],
    about: ["从长春汽车工业和城市发展出发，通过展品了解制造、设计与材料。", "Use exhibits to explore manufacturing, design and materials in the context of Changchun’s automotive heritage."],
    logistics: ["展馆预约及互动内容按年龄和开放安排确认。", "Confirm venue access and interactive content for the group’s age and schedule."],
    audience: ["学校、工程主题团", "Schools and engineering interest groups"],
    alt: ["长春电影制片厂旧址展厅的汽车展品", "Classic car exhibited at the former Changchun Film Studio"],
    source: "Classic car in an exhibition hall of Changchun Film Studio 1.jpg", author: "ChengH", license: "by-sa/4.0",
  },
  {
    id: "history", title: ["东北历史文化", "Northeast History & Culture"], category: ["城市与铁路史", "Urban and railway history"],
    about: ["沿哈尔滨老街与铁路遗存，理解城市格局、铁路发展和建筑风貌。", "Trace how railways, streets and architecture shaped Harbin, using heritage sites as points of reference."],
    logistics: ["根据展馆开放和团队年龄安排阅读、步行与讲解。", "Adapt walking routes, readings and interpretation to group age and site access."],
    audience: ["历史文化团、学校", "History groups and schools"],
    alt: ["哈尔滨中央大街夜景与街头行人", "Pedestrians on Harbin’s Central Street at night"],
    source: "201906 Harbin Central Street at night 01.jpg", author: "Jonashtand", license: "by-sa/4.0",
  },
] as const;

const services: { icon: ServiceItem["icon"]; title: Text; description: Text }[] = [
  { icon: "badge", title: ["在地导游协调", "Local Guide Coordination"], description: ["根据团型、讲解主题和语种安排服务，逐团核对。", "Confirm guiding arrangements by group type, subject and language."] },
  { icon: "bus", title: ["跨区域交通衔接", "Cross-region Transport"], description: ["核对黑吉之间的高铁、接送、行李与行车时间。", "Coordinate rail connections, transfers, baggage and drive times across Heilongjiang and Jilin."] },
  { icon: "clipboard", title: ["季节性行程安排", "Seasonal Itineraries"], description: ["按景区开放、积雪、气温和日照调整游览节奏。", "Plan around site access, snow, temperature and daylight."] },
  { icon: "shield", title: ["冰雪出行准备", "Winter Travel Planning"], description: ["出团前沟通保暖装备、道路天气及替代安排。", "Discuss clothing, road conditions and contingency plans before departure."] },
  { icon: "compass", title: ["精品小团与研学", "Small Groups & Study Visits"], description: ["按人数、年龄与活动目标匹配步行强度和场馆动线。", "Match activity levels and venue routes to group size, age and learning goals."] },
  { icon: "speech", title: ["团队接待与质量跟进", "Group Support & Quality Follow-up"], description: ["对接学校、企业和旅行社，约定现场沟通与行后反馈。", "Agree on-site communication and follow-up with schools, businesses and travel partners."] },
];

export function getNortheastEditorial(locale: SiteLocale) {
  const t = ([zh, en]: Text) => locale === "zh" ? zh : en;
  const waterfall = attractionImageAttributions.find(photo => photo.id === "ne-changbai-north")!;
  return {
    slug: "northeast",
    officeSlugs: ["harbin", "changchun"],
    destinationName: t(["中国东北", "Northeast China"]),
    hero: {
      eyebrow: "DISCOVER NORTHEAST CHINA",
      title: t(["中国东北 · 四季皆精彩", "Northeast China — Beyond the Seasons"]),
      description: t(["从北国冰雪到长白秘境，从森林湖泊到边境风情，探索不一样的中国东北。", "From northern snows to the hidden landscapes of Changbai, discover forest lakes, borderland cultures and a different side of Northeast China."]),
      action: t(["探索东北旅程", "Explore Northeast Journeys"]),
      src: waterfall.imageSrc, alt: t([waterfall.nameZh, waterfall.nameEn]), credit: waterfall,
    },
    operations: {
      title: t(["深耕东北，哈尔滨与长春双自营", "Your Local Teams in Harbin and Changchun"]),
      introduction: t(["双自营运营团队分别立足黑龙江和吉林，协同安排东北跨区域线路与当地接待。", "Our own teams in Harbin and Changchun coordinate local reception and cross-region journeys throughout Heilongjiang and Jilin."]),
      services: [
        t(["按季节协调冰雪、森林湖泊与边境文化线路", "Plan winter, forest, lake and borderland itineraries around the seasons"]),
        t(["服务高端精品小团、学校研学与企业团队", "Support premium small groups, study trips and corporate groups"]),
        t(["按线路、人数与行李协调合规旅游车辆及专业导游", "Coordinate licensed tour transport and professional guides for each route and group"]),
      ],
      src: waterfall.imageSrc, alt: t([waterfall.nameZh, waterfall.nameEn]),
      caption: t(["吉林 · 长白山北景区", "Changbai North Scenic Area, Jilin"]), credit: waterfall,
    },
    featuredProducts: programmes.map(([id]) => id),
    journeyHighlights: Object.fromEntries(programmes.map(([id, highlights]) => [id, [...highlights]])),
    journeysTitle: t(["精选东北旅程", "Curated Northeast Journeys"]),
    journeysDescription: t(["以长春或哈尔滨为起点，探索吉林与黑龙江。", "Start in Changchun or Harbin and explore Jilin and Heilongjiang."]),
    signature: {
      title: t(["不一样的东北", "Experience Northeast China Differently"]),
      description: t(["八个定制旅行方向。开放时间、活动内容及服务安排以询盘确认为准。", "Eight ideas for a tailor-made visit. Access, activities and services are confirmed on inquiry."]),
      items: experiences.map(item => {
        const [family, version] = item.license.split("/");
        const frame = "frame" in item ? item.frame : undefined;
        return {
          title: t(item.title), category: t(item.category), description: t(item.about), resource: t(item.logistics), audience: t(item.audience),
          photo: {
            src: `/images/destinations/northeast/${item.id}.webp`, alt: t(item.alt),
            credit: {
              author: item.author, credit: `${item.author} / Wikimedia Commons`,
              license: `CC ${family.toUpperCase()} ${version}`, licenseUrl: `https://creativecommons.org/licenses/${item.license}/`,
              sourcePage: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(item.source.replaceAll(" ", "_"))}`,
              modification: frame ? `原视频 ${frame} 取帧转 WebP，卡片按横幅裁切。` : "原图缩放并转 WebP，卡片按横幅裁切。",
              modificationEn: frame ? `Still extracted at ${frame} and converted to WebP. Display cropped on the card.` : "Resized and converted to WebP. Display cropped on the card.",
            },
          },
        };
      }),
    },
    cases: [],
    fleetIds: [] as const,
    servicesTitle: t(["值得信赖的东北地接伙伴", "Your Trusted DMC Partner in Northeast China"]),
    services: services.map(({ icon, title, description }) => ({ icon, title: t(title), description: t(description) })),
  };
}
