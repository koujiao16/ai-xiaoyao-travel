import { overseasHeritageId } from "@/data/overseas-products";
import { getDestinationServices } from "./shaanxi-editorial";
import { attractionImageAttributions } from "./image-attributions";
import { localePath, type SiteLocale } from "./locale-paths";

type Text = readonly [zh: string, en: string];

const experiences = [
  {
    id: "drama", title: ["沉浸式戏剧文化", "Immersive Theatre"], category: ["只有河南·戏剧幻城", "Unique Henan · Land of Dramas"],
    description: ["从剧场建筑、舞台语言和河南故事切入，按团队节奏策划观演路线。", "Build a theatre visit around Henan stories, stagecraft and the venue’s architecture."],
    resource: ["开放剧目、场次、席位和团队动线以场馆回复为准。", "Shows, seats and group access depend on the venue’s schedule."],
    audience: ["文化团、企业团队", "Cultural and corporate groups"],
    alt: ["只有河南·戏剧幻城实景", "Unique Henan Land of Dramas"],
    file: "20231023 Unique Henan Land of Dramas 02.jpg",
  },
  {
    id: "chan", title: ["禅修文化体验", "Chan Culture"], category: ["特殊兴趣旅行", "Special-interest travel"],
    description: ["以嵩山寺院建筑和禅宗历史为线索，了解礼仪、空间和日常修习的文化背景。", "Explore Chan history through the architecture, etiquette and daily traditions of Songshan’s temples."],
    resource: ["静坐或专题交流视场所规则与实际可安排情况确认。", "Any sitting session or discussion depends on site rules and availability."],
    audience: ["文化团、静心主题小团", "Cultural groups and small interest groups"],
    alt: ["登封少林寺钟楼", "Bell tower at Shaolin Temple, Dengfeng"],
    file: "20241103 Bell Tower of Shaolin Temple.jpg",
  },
  {
    id: "kung-fu", title: ["少林功夫体验", "Shaolin Kung Fu"], category: ["传统武术文化", "Traditional martial arts"],
    description: ["结合登封武术文化，了解基本拳法、动作节奏和训练礼仪。", "Learn about basic forms, movement and training etiquette in Dengfeng’s martial arts tradition."],
    resource: ["演示或基础动作体验视场地、指导人员、年龄和安全条件确认。", "Demonstrations or introductory practice depend on venue, instructors, age and safety requirements."],
    audience: ["研学团、文化小团", "School and cultural groups"],
    alt: ["少林武术表演", "Shaolin martial arts demonstration"],
    file: "20241103 Shaolin Martial Art Performance 06.jpg",
  },
  {
    id: "museum", title: ["博物馆深度探索", "Museum Deep Dive"], category: ["华夏文明研学", "Chinese civilisation studies"],
    description: ["以河南博物院等场馆为线索，从器物、礼制和古都历史设计主题参访。", "Plan a themed visit through objects, ritual and the history of ancient capitals, with venues such as Henan Museum."],
    resource: ["展厅开放、讲解语种及团体预约随实际档期确认。", "Galleries, guiding languages and group bookings depend on availability."],
    audience: ["学校、历史文化团", "Schools and history-focused groups"],
    alt: ["郑州河南博物院主馆外观", "Main building of Henan Museum in Zhengzhou"],
    file: "20210220 Henan Museum - main hall 01.jpg",
  },
  {
    id: "sancai", title: ["唐三彩制作", "Tang Sancai Pottery"], category: ["传统工艺实践", "Traditional craft"],
    description: ["从洛阳三彩器物入手，了解造型、施釉与烧制。可按团型询问手作环节。", "Explore the forms, glazes and firing of Luoyang’s sancai ceramics, with hands-on options on request."],
    resource: ["体验材料、工坊、烧制及成品领取方式以询盘确认为准。", "Workshop, materials, firing and collection arrangements are confirmed on request."],
    audience: ["亲子团、学校、工艺爱好者", "Families, schools and craft enthusiasts"],
    alt: ["河南博物院藏三彩鸳鸯尊", "Tang sancai mandarin duck vessel at Henan Museum"],
    file: "20210220 Tri-color glazed pottery Zun shaped of mandarin duck, Henan Museum.jpg",
  },
  {
    id: "heritage", title: ["非遗文化体验", "Living Heritage"], category: ["传统技艺传承", "Traditional skills"],
    description: ["以开封朱仙镇木版年画为例，了解刻版、套色与印制背后的节俗。", "Discover the blocks, colours and New Year customs behind Zhuxian Town woodblock prints."],
    resource: ["展示、交流与手作环节按可咨询的场所及人员安排确认。", "Demonstrations, talks and hands-on activities depend on venue and practitioner availability."],
    audience: ["文化团、研学团", "Cultural and school groups"],
    alt: ["朱仙镇木版年画", "New Year woodblock print from Zhuxian Town"],
    file: "20100215 New year painting of Zhuxian Town.jpg",
  },
  {
    id: "oracle-bone", title: ["甲骨文与考古探索", "Oracle Bones & Archaeology"], category: ["中华文字文明", "Early Chinese writing"],
    description: ["围绕安阳殷墟的甲骨文与商代遗址，了解字形、出土背景和考古记录。", "Explore early writing, excavation context and archaeological records through the Shang remains at Yinxu in Anyang."],
    resource: ["可按年龄设计展览观察和字形辨识，场馆与活动安排以确认方案为准。", "Exhibition observation and character recognition can be tailored by age, subject to the agreed plan."],
    audience: ["学校、文字与考古兴趣团", "Schools and writing or archaeology groups"],
    alt: ["河南安阳小屯出土的商代刻辞甲骨", "Inscribed Shang oracle bone excavated at Xiaotun, Anyang"],
    file: "Inscribed oracle bone, Shang Dynasty, Xiaotun, Anyang, Henan.jpg", author: "Furius", license: "CC0 1.0",
  },
  {
    id: "cuisine", title: ["中原饮食文化", "Central Plains Cuisine"], category: ["地方特色餐饮", "Regional dining"],
    description: ["从洛阳水席到开封小吃，按团队口味了解中原地方风味与餐桌习俗。", "Get to know Central Plains flavours and dining customs through Luoyang’s water banquet and Kaifeng snacks."],
    resource: ["菜单、餐厅及过敏原信息按团确认。", "Menus, restaurants and allergens are checked for each group."],
    audience: ["美食团、企业与文化团队", "Food, corporate and cultural groups"],
    alt: ["洛阳水席菜品牡丹燕菜", "Peony yan cai, a Luoyang water banquet dish"],
    file: "Mu dan yan cai(牡丹燕菜).jpg", author: "Roci xu",
  },
] as const;

export function getHenanEditorial(locale: SiteLocale) {
  const t = ([zh, en]: Text) => locale === "zh" ? zh : en;
  const longmen = attractionImageAttributions.find(photo => photo.id === "henan-longmen-grottoes")!;
  return {
    slug: "henan",
    officeSlug: "zhengzhou",
    destinationName: t(["河南", "Henan"]),
    hero: {
      eyebrow: t(["DISCOVER HENAN", "Discover Henan"]),
      title: t(["河南 · 走进中原文明", "Henan · Discover the Central Plains"]),
      description: t(["从洛阳石窟和登封武术到开封戏曲与安阳甲骨文，沿古都与黄河读懂中原。", "Explore the Central Plains through Luoyang’s grottoes, Dengfeng’s martial arts, Kaifeng’s traditions and Anyang’s oracle bones."]),
      action: t(["探索河南旅程", "Explore Henan Journeys"]),
      src: longmen.imageSrc, alt: t([longmen.nameZh, longmen.nameEn]), credit: longmen,
    },
    operations: {
      title: t(["深耕河南，本地接待", "Your Local Partner in Henan"]),
      introduction: t(["由郑州联络团队协调河南段接待，为海外旅行社、学校与企业衔接城际交通、文化参访及现场服务。", "Our Zhengzhou team coordinates Henan ground arrangements for overseas travel companies, schools and corporate groups, from intercity transfers to cultural visits and on-site support."]),
      services: [
        t(["按人数和行李核对分车、接站与跨城动线", "Plan vehicle assignments, station pickups and intercity routing around group size and luggage"]),
        t(["按活动主题协调场馆预约、导游语种与现场签到", "Coordinate site bookings, guiding languages and on-site registration around the group’s programme"]),
        t(["逐团确认酒店、团队餐、宴会及饮食需求", "Confirm hotels, group meals, banquets and dietary needs for each group"]),
      ],
      src: longmen.imageSrc, alt: t([longmen.nameZh, longmen.nameEn]),
      caption: t(["河南洛阳 · 龙门石窟", "Longmen Grottoes, Luoyang, Henan"]), credit: longmen,
    },
    featuredProducts: [overseasHeritageId],
    journeysTitle: t(["精选河南旅程", "Curated Henan Journeys"]),
    journeysDescription: t(["连走洛阳、登封和开封，从古都遗址到地方餐桌。", "Link Luoyang, Dengfeng and Kaifeng through ancient sites and regional food traditions."]),
    signature: {
      title: t(["不一样的河南", "Experience Henan Differently"]),
      description: t(["从戏剧到考古，八个旅行策划方向。具体活动、场次与接待安排以询盘确认为准。", "Eight ways to plan a visit, from theatre to archaeology. Activities, sessions and arrangements are confirmed on inquiry."]),
      items: experiences.map(item => {
        const author = "author" in item ? item.author : "Windmemories";
        const license = "license" in item ? item.license : "CC BY-SA 4.0";
        const licenseUrl = license === "CC0 1.0" ? "https://creativecommons.org/publicdomain/zero/1.0/" :
          "https://creativecommons.org/licenses/by-sa/4.0/";
        return {
          title: t(item.title), category: t(item.category), description: t(item.description), resource: t(item.resource), audience: t(item.audience),
          photo: {
            src: `/images/destinations/henan/${item.id}.webp`, alt: t(item.alt),
            credit: { author, credit: `${author} / Wikimedia Commons`, license, licenseUrl,
              sourcePage: `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(item.file.replaceAll(" ", "_"))}`,
              modification: "原图缩放及转为 WebP，卡片按横幅比例裁切。",
              modificationEn: "Resized and converted to WebP. Display cropped on the card.",
            },
          },
        };
      }),
    },
    casesTitle: t(["河南真实接待案例", "Our Work in Henan"]),
    casesDescription: t(["精选官网已公开的河南段团队接待记录。", "A published group reception programme with a Henan leg."]),
    cases: [{
      title: t(["新加坡入境团 · 西安与洛阳", "Singapore Inbound Group · Xi’an and Luoyang"]),
      routeLabel: t(["2025 · 新加坡 · 90+ 人", "2025 · Singapore · 90+ guests"]),
      description: t(["服务覆盖入境团队接待、景区协调、酒店及餐饮执行。", "Services covered inbound group reception, attraction coordination, hotels and meals."]),
      href: localePath("/cases", locale),
    }],
    fleetIds: ["toyota-hiace-9"] as const,
    fleetDescription: t(["河南车型参考。实际调配按团队人数、行李及路线确认。", "Henan vehicle reference. Availability is confirmed for your group, luggage and route."]),
    servicesTitle: t(["值得信赖的河南地接伙伴", "Your Trusted DMC Partner in Henan"]),
    services: getDestinationServices(locale),
  };
}
