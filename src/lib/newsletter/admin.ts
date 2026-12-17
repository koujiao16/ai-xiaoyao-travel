import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { newsletterStatuses } from "./settings";

const columns = "id,email,subscribed_at,confirmed_at,unsubscribed_at,source_page,language,status,consent_at,privacy_version";
export const newsletterPageSize = 30;
export const newsletterLabels = { pending: "待确认", confirmed: "已确认", unsubscribed: "已退订" } as const;

export function isNewsletterUuid(value?: string) {
  return typeof value === "string" && /^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(value);
}

export function getNewsletterFilters(params: URLSearchParams) {
  const cleaned = new URLSearchParams();
  for (const key of ["email", "source", "lang", "status", "from", "to"]) {
    const value = (params.get(key) ?? "").trim().slice(0, 254);
    const validDate = /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
    if ((key === "email" && /^[\w@.+-]+$/.test(value)) ||
      (key === "source" && /^\/[\w/-]*$/.test(value)) ||
      (key === "lang" && /^(zh|en)$/.test(value)) ||
      (key === "status" && newsletterStatuses.some(status => status === value)) ||
      ((key === "from" || key === "to") && validDate)) cleaned.set(key, value);
  }
  return cleaned;
}

export function newsletterRows(client: SupabaseClient, filters: URLSearchParams, offset: number, limit: number, includeCount = true) {
  let query = client.from("newsletter_subscribers").select(columns, includeCount ? { count: "exact" } : undefined);
  const email = filters.get("email"), source = filters.get("source"), lang = filters.get("lang");
  const status = filters.get("status"), from = filters.get("from"), to = filters.get("to");
  if (email) query = query.ilike("email", `%${email.replaceAll("_", "\\_")}%`);
  if (source) query = query.eq("source_page", source);
  if (lang) query = query.eq("language", lang);
  if (status) query = query.eq("status", status);
  if (from) query = query.gte("subscribed_at", `${from}T00:00:00+08:00`);
  if (to) query = query.lt("subscribed_at", new Date(Date.parse(`${to}T00:00:00+08:00`) + 86_400_000).toISOString());
  return query.order("subscribed_at", { ascending: false }).order("id", { ascending: false }).range(offset, offset + limit - 1);
}

export function newsletterCsvRow(values: unknown[]) {
  return values.map(value => {
    const field = String(value ?? "");
    const safe = /^[\s]*[=+\-@]|^[\t\r\n]/.test(field) ? `'${field}` : field;
    return `"${safe.replaceAll('"', '""')}"`;
  }).join(",");
}
