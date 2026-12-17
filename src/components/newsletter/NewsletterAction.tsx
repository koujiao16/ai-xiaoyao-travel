"use client";

import { useEffect, useState } from "react";
import type { SiteLocale } from "@/lib/locale-paths";

export function NewsletterAction({ locale }: { locale: SiteLocale }) {
  const [link, setLink] = useState<{ action: string; token: string } | null>();
  const [status, setStatus] = useState<"idle" | "busy" | "done" | "expired" | "error">("idle");
  const zh = locale === "zh";
  const t = (cn: string, en: string) => zh ? cn : en;
  useEffect(() => {
    const readLink = () => {
      const params = new URLSearchParams(location.hash.slice(1));
      const action = params.get("action"), token = params.get("token");
      setLink((action === "confirm" || action === "unsubscribe") && token && /^[A-Za-z0-9_-]{43}$/.test(token) ? { action, token } : null);
      setStatus("idle");
    };
    readLink();
    window.addEventListener("hashchange", readLink);
    return () => window.removeEventListener("hashchange", readLink);
  }, []);
  async function apply() {
    if (!link) return;
    setStatus("busy");
    try {
      const response = await fetch("/api/newsletter/action", {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(link),
      });
      if (!response.ok) throw new Error();
      const result = await response.json();
      history.replaceState(null, "", location.pathname);
      setStatus(result.changed ? "done" : "expired");
    } catch { setStatus("error"); }
  }
  const stopping = link?.action === "unsubscribe";
  return <main className="mx-auto max-w-xl px-5 py-24 text-center text-[#183c43]">
    <h1 className="text-4xl">{stopping ? t("取消邮件订阅", "Unsubscribe from emails") : t("确认邮件订阅", "Confirm your subscription")}</h1>
    <div role="status" className="mt-4">
      {link === null && t("请从订阅邮件中打开有效链接。", "Open a valid link from your subscription email.")}
      {status === "done" && (stopping ? t("您已停止接收订阅邮件。", "You’re unsubscribed.") : t("订阅已确认。", "Your subscription is confirmed."))}
      {status === "expired" && t("此链接已使用或已过期。", "This link was already used or has expired.")}
      {status === "error" && t("暂时无法处理，请重试。", "We couldn't process your request. Please try again.")}
    </div>
    {link && (status === "idle" || status === "busy" || status === "error") && <button type="button" onClick={apply} disabled={status === "busy"} className="brand-primary mt-5 px-6 py-3 disabled:opacity-60">
      {stopping ? t("确认退订", "Confirm unsubscribe") : t("确认订阅", "Confirm subscription")}
    </button>}
  </main>;
}
