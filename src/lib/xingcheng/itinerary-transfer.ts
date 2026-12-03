import { TRAVEL_REGIONS, type TravelRegion } from "./travel-regions";

export const MAX_ITINERARY_DAYS = 15;
export const QUOTE_ITINERARY_PREFIX = "ai-xiaoyao-itinerary:";

type Project = { id: string; name: string; kind: string };
type DailyDetails = { meals: string[]; lodging: string };
type Transfer = { name: string; region: TravelRegion; days: Array<DailyDetails & { projects: Project[] }> };

export function createItineraryTransfer(
  title: string, region: TravelRegion, count: number,
  itinerary: Array<Project & { day: number }>, details: Record<number, DailyDetails>,
): Transfer {
  return {
    name: title.trim().replace(/报价$/, "").trim() || "定制行程",
    region,
    days: Array.from({ length: Math.max(1, Math.min(MAX_ITINERARY_DAYS, count)) }, (_, index) => {
      const day = index + 1;
      return {
        projects: itinerary.filter(item => item.day === day).map(({ id, name, kind }) => ({ id, name, kind })),
        meals: details[day]?.meals ?? [],
        lodging: details[day]?.lodging ?? "",
      };
    }),
  };
}

export function readItineraryTransfer(raw: string | null): Transfer {
  const draft = JSON.parse(raw ?? "null") as Transfer | null;
  if (!draft || typeof draft.name !== "string" || !TRAVEL_REGIONS.some(({ id }) => id === draft.region)
    || !Array.isArray(draft.days) || !draft.days.length || draft.days.length > MAX_ITINERARY_DAYS
    || !draft.days.every(day => day && typeof day.lodging === "string" && Array.isArray(day.meals)
      && day.meals.every(meal => ["早餐", "中餐", "晚餐"].includes(meal)) && Array.isArray(day.projects)
      && day.projects.every(item => item && typeof item.id === "string" && item.id
        && typeof item.name === "string" && item.name.trim() && ["景点", "服务"].includes(item.kind)))) {
    throw new Error("Invalid itinerary transfer");
  }
  return draft;
}
