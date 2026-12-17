import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAdminUser } from "@/lib/admin/server-media";
import { getNewsletterFilters, isNewsletterUuid, newsletterLabels, newsletterPageSize, newsletterRows } from "@/lib/newsletter/admin";
import { newsletterStatuses } from "@/lib/newsletter/settings";
import { stopNewsletterSubscription } from "./actions";

export const dynamic = "force-dynamic";
const field = "w-full rounded-lg border border-[#d9cbb8] bg-white px-3 py-2 text-sm";
const dateFormat = new Intl.DateTimeFormat("zh-CN", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Shanghai" });
const format = (value: string | null) => value ? dateFormat.format(new Date(value)) : "—";
const eventLabels: Record<string, string> = { requested: "提交同意", confirmed: "邮件确认", unsubscribed: "邮件退订", admin_unsubscribed: "管理员退订" };

export default async function NewsletterAdminPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const access = await requireAdminUser().catch(() => null);
  if (!access) redirect("/admin/login?next=/admin/newsletter");
  const direct = await searchParams;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(direct)) if (typeof value === "string") params.set(key, value);
  const filters = getNewsletterFilters(params);
  const page = Math.min(1000, Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1));
  const historyId = params.get("history") ?? undefined;
  const { supabase } = access;
  const summary = () => supabase.from("newsletter_subscribers").select("id", { head: true, count: "exact" });
  const [rows, total, ...counts] = await Promise.all([
    newsletterRows(supabase, filters, (page - 1) * newsletterPageSize, newsletterPageSize),
    summary(),
    ...newsletterStatuses.map(status => summary().eq("status", status)),
  ]);
  const history = isNewsletterUuid(historyId) ? await supabase.from("newsletter_events")
    .select("event,occurred_at,source_page,language,privacy_version").eq("subscriber_id", historyId!).order("occurred_at", { ascending: false }).limit(200) : null;
  const stats = [["全部订阅", total.count], ...newsletterStatuses.map((status, i) => [newsletterLabels[status], counts[i].count])];
  const query = (key: string, value: string) => {
    const next = new URLSearchParams(filters);
    next.set("page", String(page));
    next.set(key, value);
    return `/admin/newsletter?${next}`;
  };

  return <section className="text-[#342d29]">
    <h1 className="text-3xl font-semibold">邮件订阅管理</h1>
    {(rows.error || total.error || counts.some(count => count.error)) ? <p role="alert" className="mt-5 rounded-xl bg-white p-5">暂时无法读取订阅资料。请检查 Newsletter 数据迁移及服务状态。</p> : <>
      <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-4">{stats.map(([label, count]) => <div key={label} className="rounded-xl border border-[#e2d6c6] bg-white p-4"><dt>{label}</dt><dd className="text-2xl font-semibold">{count}</dd></div>)}</dl>
      <form method="get" className="mt-6 grid grid-cols-2 items-end gap-3 rounded-xl border border-[#e2d6c6] bg-white p-4 lg:grid-cols-4">
        <label className="text-sm">邮箱搜索<input className={field} name="email" defaultValue={filters.get("email") ?? ""} /></label>
        <label className="text-sm">来源页面<input className={field} name="source" placeholder="/zh" defaultValue={filters.get("source") ?? ""} /></label>
        <label className="text-sm">语言<select className={field} name="lang" defaultValue={filters.get("lang") ?? ""}><option value="">全部</option><option value="zh">中文</option><option value="en">英文</option></select></label>
        <label className="text-sm">状态<select className={field} name="status" defaultValue={filters.get("status") ?? ""}><option value="">全部</option>{newsletterStatuses.map(status => <option key={status} value={status}>{newsletterLabels[status]}</option>)}</select></label>
        <label className="text-sm">订阅起始日期<input className={field} type="date" name="from" defaultValue={filters.get("from") ?? ""} /></label>
        <label className="text-sm">订阅结束日期<input className={field} type="date" name="to" defaultValue={filters.get("to") ?? ""} /></label>
        <button className="rounded-lg bg-[#8b3e2f] px-3 py-2 text-sm text-white" type="submit">筛选</button>
        <a href={`/api/admin/newsletter/export?${filters}`} className="rounded-lg border border-[#8b3e2f] px-3 py-2 text-center text-sm">导出筛选结果 CSV</a>
      </form>
      <h2 className="mt-7 text-xl font-medium">最近新增 · {rows.count ?? 0} 条符合筛选</h2>
      <div className="mt-3 overflow-x-auto rounded-xl border border-[#e2d6c6] bg-white">
        <table className="w-full min-w-[760px] text-left text-sm"><thead><tr className="bg-[#f6ede3]">{["邮箱 / 来源","状态 / 语言","订阅 / 同意","确认 / 退订","操作"].map(label => <th key={label} scope="col" className="p-3">{label}</th>)}</tr></thead>
          <tbody>{rows.data?.map(row => <tr key={row.id} className="border-t border-[#e2d6c6]">
            <td className="p-3">{row.email}<br /><small>{row.source_page}</small></td>
            <td className="p-3">{newsletterLabels[row.status as keyof typeof newsletterLabels]} · {row.language}</td>
            <td className="p-3">{format(row.subscribed_at)}<br /><small>{format(row.consent_at)} · {row.privacy_version}</small></td>
            <td className="p-3">{format(row.confirmed_at)}<br /><small>{format(row.unsubscribed_at)}</small></td>
            <td className="p-3"><Link href={query("history", row.id) + "#history"} className="underline">历史</Link>
              {row.status !== "unsubscribed" && <form action={stopNewsletterSubscription} className="mt-1"><input type="hidden" name="id" value={row.id} /><button className="text-[#8b3e2f] underline" type="submit">取消订阅</button></form>}</td>
          </tr>)}
          {!rows.data?.length && <tr><td colSpan={5} className="p-5">没有符合筛选条件的订阅。</td></tr>}</tbody>
        </table>
      </div>
      <div className="mt-4 flex items-center gap-5 text-sm">{page > 1 && <Link className="underline" href={query("page", String(page - 1))}>上一页</Link>}<span>第 {page} 页</span>{page * newsletterPageSize < (rows.count ?? 0) && <Link className="underline" href={query("page", String(page + 1))}>下一页</Link>}</div>
      {history && <section id="history" className="mt-6 rounded-xl border border-[#e2d6c6] bg-white p-4"><h2 className="text-lg">订阅历史</h2>
        {history.error ? <p>暂时无法读取历史记录。</p> : <ul className="mt-2 space-y-2 text-sm">{history.data?.map((entry, i) => <li key={i}>{format(entry.occurred_at)} · {eventLabels[entry.event]} {entry.source_page && `· ${entry.source_page} · ${entry.language} · ${entry.privacy_version}`}</li>)}</ul>}
      </section>}
    </>}
  </section>;
}
