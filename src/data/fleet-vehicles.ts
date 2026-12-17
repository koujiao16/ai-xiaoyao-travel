export const fleetCategories = {
  private: { zh: "高端私家", en: "Premium private" },
  small: { zh: "精品小团", en: "Small groups" },
  mid: { zh: "精品中巴", en: "Minibuses" },
  vip: { zh: "VIP 巴士", en: "VIP coaches" },
  large: { zh: "大型巴士", en: "Large coaches" },
} as const;

export const fleetPhotoLabels = {
  exterior: { zh: "外观", en: "Exterior" },
  interior: { zh: "内饰", en: "Interior" },
  seats: { zh: "座椅", en: "Seats" },
} as const;

export type FleetCategory = keyof typeof fleetCategories;
type FleetPhotoKind = keyof typeof fleetPhotoLabels;

const models = [
  ["hongqi-5", "private", 5, "红旗", "Hongqi", false, ["exterior", "interior", "seats"]],
  ["mercedes-v260l-7", "private", 7, "奔驰 V260L 尊贵加长版", "Mercedes-Benz V260L Long", true, ["exterior", "interior", "seats"]],
  ["denza-d9-7", "private", 7, "腾势 D9", "Denza D9", false, ["exterior", "interior", "seats"]],
  ["buick-7", "private", 7, "别克", "Buick", false, ["exterior", "interior", "seats"]],
  ["mercedes-vito-9", "small", 9, "奔驰威霆", "Mercedes-Benz Vito", true, ["exterior", "interior", "seats"]],
  ["toyota-hiace-9", "small", 9, "丰田海狮", "Toyota HiAce", false, ["exterior", "interior", "seats"]],
  ["maxus-luxury-9", "small", 9, "大通豪华版", "Maxus Luxury", false, ["exterior", "interior", "seats"]],
  ["maxus-standard-9", "small", 9, "大通标准版", "Maxus Standard", false, ["exterior", "interior", "seats"]],
  ["toyota-coaster-17", "mid", 17, "丰田考斯特", "Toyota Coaster", true, ["exterior", "interior", "seats"]],
  ["toyota-coaster-18", "mid", 18, "丰田考斯特", "Toyota Coaster", false, ["exterior", "interior", "seats"]],
  ["coaster-style-19", "mid", 19, "考斯特式标准中巴", "Standard Coaster-style minibus", false, ["exterior", "interior", "seats"]],
  ["yutong-coaster-style-19", "mid", 19, "宇通考斯特式中巴", "Yutong Coaster-style minibus", false, ["exterior", "interior", "seats"]],
  ["vip-2-plus-1-17", "vip", 17, "VIP 2+1 巴士", "VIP 2+1 coach", false, ["exterior", "interior", "seats"]],
  ["vip-2-plus-1-27", "vip", 27, "VIP 2+1 巴士", "VIP 2+1 coach", false, ["exterior", "interior", "seats"]],
  ["vip-2-plus-1-38", "vip", 38, "VIP 2+1 巴士", "VIP 2+1 coach", false, ["exterior", "interior", "seats"]],
  ["zhongtong-gold-38", "large", 38, "中通旅游巴士（金色）", "Zhongtong touring coach (gold)", false, ["exterior", "interior"]],
  ["yutong-coach-38", "large", 38, "宇通旅游巴士", "Yutong touring coach", false, ["exterior", "interior", "seats"]],
  ["yutong-coach-50", "large", 50, "宇通旅游大巴", "Yutong touring coach", false, ["exterior", "interior", "seats"]],
] as const satisfies readonly (readonly [
  id: string, category: FleetCategory, seats: number, zh: string, en: string,
  portraitCover: boolean, photos: readonly FleetPhotoKind[],
])[];

export type FleetVehicleId = typeof models[number][0];

export const fleetVehicles = models.map(([id, category, seats, zh, en, portraitCover, kinds]) => ({
  id,
  category,
  seats,
  name: { zh, en },
  portraitCover,
  photos: kinds.map(kind => ({ kind, src: `/images/fleet/${id}/${kind}.webp` })),
}));

export function getFleetVehicle(id: FleetVehicleId) {
  return fleetVehicles.find(vehicle => vehicle.id === id);
}
