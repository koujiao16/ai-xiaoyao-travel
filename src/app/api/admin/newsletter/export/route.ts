import { requireAdminUser } from "@/lib/admin/server-media";
import { getNewsletterFilters, newsletterCsvRow, newsletterRows } from "@/lib/newsletter/admin";

export async function GET(request: Request) {
  const options = { "Cache-Control": "private, no-store" };
  const access = await requireAdminUser(request).catch(() => null);
  if (!access) return new Response("Forbidden", { status: 403, headers: options });
  const filters = getNewsletterFilters(new URL(request.url).searchParams);
  const lines = [newsletterCsvRow(["id","email","subscribed_at","confirmed_at","unsubscribed_at","source_page","language","status","consent_at","privacy_version"])];
  const size = 500;
  for (let offset = 0; ; offset += size) {
    const result = await newsletterRows(access.supabase, filters, offset, size, offset === 0);
    if (result.error) return new Response("Export unavailable", { status: 503, headers: options });
    if ((result.count ?? 0) > 20000) return new Response("Use a narrower date or status filter", { status: 413, headers: options });
    for (const row of result.data ?? []) lines.push(newsletterCsvRow([
      row.id,row.email,row.subscribed_at,row.confirmed_at,row.unsubscribed_at,row.source_page,row.language,row.status,row.consent_at,row.privacy_version,
    ]));
    if ((result.data?.length ?? 0) < size) break;
  }
  return new Response("\uFEFF" + lines.join("\r\n"), { headers: {
    ...options, "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="newsletter-subscribers.csv"',
  } });
}
