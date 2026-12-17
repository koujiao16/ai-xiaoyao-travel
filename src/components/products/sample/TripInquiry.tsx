"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { buildProductInquiryUrl } from "@/lib/product-inquiry";

export function TripInquiry({ title, isZh, contactHref }: { title: string; isZh: boolean; contactHref: string }) {
  const [date, setDate] = useState("");
  const [tbd, setTbd] = useState(true);
  const [group, setGroup] = useState("");
  const [hotel, setHotel] = useState("");
  const [requests, setRequests] = useState("");
  const [opened, setOpened] = useState(false);
  const [footerVisible, setFooterVisible] = useState(false);
  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const observer = new IntersectionObserver(([entry]) => setFooterVisible(entry.isIntersecting));
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);
  const input = "mt-2 w-full min-w-0 rounded-xl border border-[#262626]/20 bg-white px-3 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#087d70]";
  function openWhatsApp() {
    const url = buildProductInquiryUrl(title, window.location.pathname, { date: tbd ? "" : date, group, hotel, requests }, isZh ? "zh" : "en");
    window.open(url, "_blank", "noopener,noreferrer");
    setOpened(true);
  }
  return <>
    <aside id="trip-inquiry" aria-labelledby="trip-inquiry-title" className="scroll-mt-24 rounded-3xl border border-[#262626]/10 bg-white p-4 shadow-[0_8px_24px_rgb(28_55_49_/_0.1)] lg:sticky lg:top-24">
      <h2 id="trip-inquiry-title" className="text-xl font-medium">{isZh ? "规划这段旅程" : "Plan This Trip"}</h2>
      <p className="mt-2 text-sm leading-relaxed text-[#62625d]">{isZh ? "告诉我们初步需求，具体安排由团队与您确认。" : "Share your initial plans. Our team will confirm the arrangements with you."}</p>
      <div className="mt-4 grid gap-3">
        <div><label className="text-sm" htmlFor="trip-date">{isZh ? "预计出行日期" : "Travel Date"}</label><label className="mt-2 flex items-center gap-2 text-sm"><input type="checkbox" checked={tbd} onChange={e => setTbd(e.target.checked)} />{isZh ? "待定" : "To be confirmed"}</label><input id="trip-date" type="date" disabled={tbd} value={date} onChange={e => setDate(e.target.value)} className={`${input} disabled:opacity-40`} /></div>
        <label className="text-sm">{isZh ? "预计团队人数" : "Group Size"}<input value={group} maxLength={100} onChange={e => setGroup(e.target.value)} placeholder={isZh ? "人数或待定" : "Number of guests or to be confirmed"} className={input} /></label>
        <details className="rounded-xl border border-[#262626]/10 p-3"><summary className="cursor-pointer text-sm text-[#087d70]">{isZh ? "酒店偏好及特殊需求（可选）" : "Hotel preference & requests (optional)"}</summary><div className="mt-3 grid gap-3">
        <label className="text-sm">{isZh ? "酒店偏好（可选）" : "Hotel Preference (optional)"}<input value={hotel} maxLength={200} onChange={e => setHotel(e.target.value)} placeholder={isZh ? "待确认" : "To be confirmed"} className={input} /></label>
        <label className="text-sm">{isZh ? "特殊需求（可选）" : "Special Requests (optional)"}<textarea value={requests} maxLength={1500} onChange={e => setRequests(e.target.value)} rows={2} className={`${input} resize-y`} /></label>
        </div></details>
      </div>
      <button type="button" onClick={openWhatsApp} className="brand-primary mt-4 w-full rounded-full px-4 py-3 text-sm font-semibold">{isZh ? "通过 WhatsApp 发送询盘" : "Send Inquiry on WhatsApp"}</button>
      <Link href={contactHref} className="mt-3 block rounded-full bg-[#262626] px-4 py-3 text-center text-sm text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">{isZh ? "其他联系方式" : "Other contact options"}</Link>
      <p className="mt-3 text-xs leading-relaxed text-[#62625d]">{isZh ? "网页表单尚未启用，可通过 WhatsApp 或邮箱询价。点击只打开聊天编辑界面，消息需您确认发送。" : "The web form is not enabled yet. Request a quote via WhatsApp or email. Opening the chat does not send your message."}</p>
      <p role="status" className="mt-2 text-xs text-[#62625d]">{opened ? (isZh ? "已请求打开 WhatsApp，请在聊天界面核对并发送。" : "WhatsApp opening requested. Review and send your message in the chat.") : ""}</p>
    </aside>
    {!footerVisible && <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#262626]/10 bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden"><button type="button" onClick={openWhatsApp} className="brand-primary block w-full rounded-full px-5 py-3 text-center text-sm font-semibold">{isZh ? "规划旅程 · WhatsApp 询盘" : "Plan this trip · WhatsApp inquiry"}</button></div>}
  </>;
}
