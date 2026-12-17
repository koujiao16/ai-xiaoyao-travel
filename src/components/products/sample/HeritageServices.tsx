import rhythm from "@/components/site/MarketingRhythm.module.css";
import { TripFeeColumn, TripServiceStandards, type ServiceItem } from "../heritage/TripServiceStandards";
import styles from "../heritage/HeritageProduct.module.css";

type Localize = (zh: string, en: string) => string;

function service(t: Localize, icon: ServiceItem["icon"], title: [string, string], description: [string, string]): ServiceItem {
  return { icon, title: t(...title), description: t(...description) };
}

export function HeritageFees({ t }: { t: Localize }) {
  return <section id="trip-services" className={rhythm.module} aria-labelledby="trip-services-title">
    <p className={styles.eyebrow}>THE PRACTICAL DETAILS</p>
    <h2 id="trip-services-title" className={styles.heading}>{t("费用包含与不包含", "What’s included and excluded")}</h2>
    <p className={styles.intro}>{t("以下为行程中列明的安排和自理项目，具体配置及费用范围以书面确认的方案为准。", "The programme lists the arrangements and self-paid items below. Final services and cost scope are set out in your written proposal.")}</p>
    <div className={`${rhythm.body} ${styles.fees}`}>
      <TripFeeColumn title={t("原资料列明的行程安排", "Arrangements in the programme")}>{[
        { label: t("游览与文化体验", "Sightseeing & culture"), text: t("按八天行程安排，门票、景区交通及演出配置以报价单为准。", "Visits and experiences follow the eight-day itinerary. Ticket, scenic transport and show arrangements are confirmed in the quotation.") },
        { label: t("高铁衔接", "High-speed rail"), text: t("西安往返河南方向高铁衔接，车站、班次及席别待确认。", "Rail connections between Shaanxi and Henan, with stations, train services and seating to be confirmed.") },
        { label: t("住宿与餐饮", "Hotels & meals"), text: t("七晚酒店或同级住宿、酒店早餐及每日行程中列明的特色餐。", "Seven nights in the listed hotels or equivalents, hotel breakfasts and regional meals listed in the daily itinerary.") },
        { label: t("西安机场接送", "Xi’an airport transfers"), text: t("抵达西安后的接机及返程送机。", "Airport pickup on arrival and drop-off for departure in Xi’an.") },
      ]}</TripFeeColumn>
      <TripFeeColumn title={t("费用不含", "Excluded") } excluded>{[
        { label: t("第5日晚餐", "Day 5 dinner"), text: t("西安晚餐自理，行程提供美食地图。", "Dinner in Xi’an is at your own expense. The itinerary provides a dining map.") },
        { label: t("第7日午餐", "Day 7 lunch"), text: t("开封午餐自理。", "Lunch in Kaifeng is at your own expense.") },
      ]}</TripFeeColumn>
    </div>
    <div className={styles.note}>
      <h3>{t("报价时确认", "To confirm in the quotation")}</h3>
      <p>{t("国际机票是否包含、最终酒店与房型、团队人数及未列服务，以书面方案为准。第1日餐食及第8日午餐、晚餐原资料未列明。", "International airfare, final hotels and room types, group size and unlisted services are subject to the written proposal. Day 1 meals and Day 8 lunch and dinner are unspecified in the programme.")}</p>
    </div>
  </section>;
}

export function HeritageFleet({ t }: { t: Localize }) {
  const fleet = "/images/products/shaanxi-henan/fleet";
  return <TripServiceStandards id="trip-fleet" kicker="ON THE ROAD"
    title={t("交通运输与车辆", "Fleet & Transportation")}
    introduction={t("行程安排西安机场接送及陆路用车。第5日由西安乘高铁赴洛阳，第7日从河南方向乘高铁返回西安。车站、车次与席别以确认方案为准。", "The itinerary includes Xi’an airport transfers and road travel. Day 5 connects Xi’an and Luoyang by high-speed rail, and Day 7 returns from Henan to Xi’an by rail. Final stations, trains and seating are confirmed in your proposal.")}
    label={t("车辆与交通安排标准", "How we plan your transport")}
    items={[
      service(t, "bus", ["车辆与团队匹配", "Vehicles matched to your group"], ["按团队人数、行李量和路线核对车辆规格。", "Check vehicle requirements against the group size, luggage and route."]),
      service(t, "sparkle", ["车辆清洁与检查", "Vehicle cleanliness & checks"], ["在方案阶段与车队确认出车前的车况和清洁检查。", "Agree pre-departure vehicle and cleanliness checks with the fleet operator during planning."]),
      service(t, "person", ["司机与接送协调", "Driver & transfer coordination"], ["与车队确认司机安排、接送时间及集合点。", "Confirm driver arrangements, pickup times and meeting points with the fleet operator."]),
      service(t, "luggage", ["乘坐与行李空间", "Seating & luggage space"], ["根据乘客及行李清单核对座位和行李空间。", "Check seating and luggage capacity against the passenger and luggage lists."]),
      service(t, "shield", ["随车关怀与应急联络", "Onboard supplies & contacts"], ["随车用品按团队清单确认，同时约定途中联络方式。", "Confirm onboard supplies against the group checklist and agree an on-tour contact procedure."]),
      service(t, "train", ["高铁及跨城衔接", "Rail & intercity connections"], ["按确认的车次协调进出站、用车和集合时间。", "Coordinate station arrivals, transfers and meeting times around the agreed rail schedule."]),
    ]}
    photos={[
      { src: `${fleet}/mercedes.webp`, alt: t("爱逍遥接待案例中的奔驰商务车", "Mercedes van in a Xiaoyao reception case") },
      { src: `${fleet}/cabin.webp`, alt: t("接待车辆的车内座椅与空间", "Passenger seats and cabin space in a reception vehicle") },
      { src: `${fleet}/boarding.webp`, alt: t("接待车辆的侧门及乘降空间", "Side door and boarding space of a reception vehicle") },
      { src: `${fleet}/departure.webp`, alt: t("真实接待案例的车队出发场景", "Fleet departure in a Xiaoyao reception case") },
    ]}
    photoCaption={t("照片来自爱逍遥真实接待案例。车型及配置依团队人数、行李和书面确认的方案安排。", "Photos are from a Xiaoyao reception case. Vehicle type and configuration depend on group size, luggage and the agreed written proposal.")}
  />;
}

export function HeritageGuide({ t }: { t: Localize }) {
  return <TripServiceStandards id="heritage-standard" kicker="THE XIAOYAO STANDARD"
    title={t("专业导游与服务质量", "Guide Services & Quality Standards")}
    introduction={t("本线路资料列有专业导游陪同。团队出发前，我们与合作方确认讲解语言、景区安排及现场执行要求，并约定行后反馈方式。", "The programme lists professional guide accompaniment. Before departure, we agree the guiding language, attraction arrangements, on-tour coordination and feedback process with our partners.")}
    label={t("我们的导游服务标准", "How we plan your guide service")}
    items={[
      service(t, "badge", ["专业导游与资质核查", "Professional guides & credentials"], ["本线路安排专业导游陪同，按服务方案核对所需资质。", "The itinerary lists professional guide accompaniment. We verify the credentials required for the agreed service." ]),
      service(t, "speech", ["多语言接待需求", "Language requirements"], ["询盘时请告知所需语言，导游语种按团队方案确认。", "Tell us your preferred language when enquiring so it can be confirmed for your group." ]),
      service(t, "landmark", ["历史文化讲解", "History & culture"], ["围绕兵马俑、龙门石窟等行程景点，沟通团队关注的讲解主题。", "Discuss the group’s interests in history and culture at itinerary sites such as the Terracotta Army and Longmen Grottoes." ]),
      service(t, "headset", ["无线讲解设备", "Wireless listening equipment"], ["如团队有无线讲解设备需求，可在方案阶段确认。", "If your group needs wireless listening equipment, discuss availability during planning." ]),
      service(t, "clipboard", ["行程质量管理", "On-tour quality management"], ["按团队核对景区预约、餐饮和现场协调，约定行后反馈方式。", "Confirm attraction bookings, dining and on-site coordination for the group, and agree how to collect feedback." ]),
      service(t, "compass", ["纯玩行程", "Sightseeing without shopping stops"], ["本线路安排纯玩，不设购物站。", "This itinerary is planned without shopping stops." ]),
    ]}
    note={{
      title: t("把品质承诺写进合同内。", "Put quality commitments in writing."),
      description: t("导游、用车及已确认的接待安排，以双方确认的合同和行程为准。", "Guide services, transport and agreed arrangements are documented in the contract and itinerary confirmed by both parties."),
    }}
  />;
}
