import type { SiteLocale } from "./locale-paths";

const experiences = [
  {
    title: ["西安国家版本馆", "Xi’an Branch of the China National Archives of Publications and Culture"],
    category: ["文化典藏", "Cultural Collections"],
    description: ["从典籍、出版物与版本收藏了解中华文明的传承。", "Explore how books, publications and their editions preserve the history of Chinese civilization."],
    resource: ["可咨询版本典藏主题参访。开放范围和预约以馆方安排为准。", "Ask about a collections-focused visit. Access and reservations depend on the museum’s arrangements."],
    audience: ["文化主题团队、学校", "Cultural groups and schools"],
  },
  {
    title: ["考古工作者带领制作文物拓片", "Archaeology-Led Rubbing Workshop"],
    category: ["考古实践", "Hands-on Archaeology"],
    description: ["由考古工作者指导，了解拓印如何记录纹饰与历史信息。", "Learn from an archaeology practitioner how rubbings record patterns and historical information."],
    resource: ["操作使用获准的材料和体验载体，具体指导安排以确认方案为准。", "Participants work with approved materials and practice surfaces. Instructor availability is confirmed for each programme."],
    audience: ["文化研学团队、学校", "Cultural study groups and schools"],
  },
  {
    title: ["大熊猫科研体验", "Giant Panda Research Experience"],
    category: ["科研研学", "Science Learning"],
    description: ["以熊猫粪便观察与分析为主题，学习如何从样本了解动物饮食。", "Explore what dung samples can tell researchers about a giant panda’s diet."],
    resource: ["可咨询由中科院教授指导的方案。导师、场地、样本条件和可开展环节需逐团确认。", "Ask about a programme led by a Chinese Academy of Sciences professor. The instructor, venue, sample access and activities are subject to confirmation."],
    audience: ["自然科学研学团队、学校", "Natural science study groups and schools"],
  },
  {
    title: ["动物营养与保护工作坊", "Animal Nutrition and Conservation Workshop"],
    category: ["动物保护体验", "Animal Conservation"],
    description: ["通过制作动物饲料窝窝头，了解动物饲养、营养搭配与保护。", "Prepare steamed feed cakes while learning about animal care, nutrition and conservation."],
    resource: ["喂食环节须获得场馆许可，并由专业人员指导。", "Feeding is subject to venue approval and supervision by qualified staff."],
    audience: ["自然教育团队、学校", "Nature education groups and schools"],
  },
] as const;

export function getShaanxiSignature(locale: SiteLocale) {
  const i = locale === "zh" ? 0 : 1;
  return {
    title: ["不一样的陕西", "Beyond the Ordinary"][i],
    description: ["不止于观光，更深入中国文化与探索之旅。", "Go beyond sightseeing and discover deeper connections with China’s culture, history and science."][i],
    items: experiences.map(item => ({
      title: item.title[i], category: item.category[i], description: item.description[i],
      resource: item.resource[i], audience: item.audience[i],
    })),
  };
}
