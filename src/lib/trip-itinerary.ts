import type { ProductItineraryDay } from "@/data/products";

/** Display-only redaction. Original catalogue records and service descriptions stay intact. */
export function publicTripText(text: string, isZh: boolean) {
  return text.replace(/(?:CNY|RMB|¥|￥)\s*\d+(?:[–—~-]\d+)?(?:\.\d+)?|\d+(?:[–—~-]\d+)?(?:\.\d+)?\s*元(?:\/人)?(?:\/正)?/gi, isZh ? "（金额请询盘确认）" : "(amount confirmed on inquiry)");
}
export function dayTransportNotes(day: ProductItineraryDay): string[] {
  // Quote exact original clauses only; no assumptions about transport or timing.
  return (day.descriptionCN.match(/[^。；\n]*(?:乘车|车程|专车接机|送机|乘火车|高铁)[^。；\n]*/g) ?? []).map(x=>x.trim()).filter(Boolean);
}
export function nextExpandedDays(current: number[], day: number): number[] {
  return current.includes(day) ? current.filter(n=>n!==day) : [...current,day];
}
