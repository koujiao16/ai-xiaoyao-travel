"use client";

import rhythm from "@/components/site/MarketingRhythm.module.css";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { IconMail } from "@/components/ui/Icons";
import { normalizeNewsletterEmail } from "@/lib/newsletter/settings";
import { localePath, type SiteLocale } from "@/lib/locale-paths";

export function Newsletter({ locale, signupEnabled }: { locale: SiteLocale; signupEnabled: boolean }) {
  const zh = locale === "zh";
  const t = (cn: string, en: string) => zh ? cn : en;
  const page = usePathname();
  const started = useRef(0);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error" | "invalid">("idle");
  useEffect(() => { started.current = Date.now(); }, []);
  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!signupEnabled || status === "sending") return;
    const data = new FormData(event.currentTarget);
    const email = normalizeNewsletterEmail(data.get("email"));
    if (!email || data.get("consent") !== "on") { setStatus("invalid"); return; }
    setStatus("sending");
    try {
      const response = await fetch("/api/newsletter/subscribe", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source: page, language: locale, consent: true, started: started.current, website: data.get("website") }),
        signal: AbortSignal.timeout(15_000),
      });
      setStatus(response.ok ? "success" : response.status === 400 ? "invalid" : "error");
    } catch { setStatus("error"); }
  }
  return <section id="newsletter" aria-labelledby="newsletter-title" className={`${rhythm.module} ${rhythm.distinct} bg-[#edf5f1] px-5 text-[#183c43]`}>
    <div className="mx-auto max-w-[660px] text-center">
      <IconMail className="mx-auto h-6 w-6 text-[#087d70]" />
      <h2 id="newsletter-title" className="mt-3 text-3xl font-normal sm:text-4xl">{t("发现中国，先人一步", "Discover What's Next in China")}</h2>
      <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-[#40575d] sm:text-base">{t("获取最新旅游产品、季节限定线路、特色体验及目的地动态。", "Stay informed about our latest journeys, seasonal experiences and destination updates across China.")}</p>
      <form className={`${rhythm.body} relative mx-auto max-w-lg`} onSubmit={subscribe} method="post">
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <label htmlFor="newsletter-email" className="sr-only">{t("邮箱", "Email address")}</label>
          <input id="newsletter-email" name="email" type="email" autoComplete="email" required disabled={!signupEnabled} maxLength={254} placeholder={t("您的邮箱", "Your email address")} className="min-w-0 flex-1 rounded-full border border-[#9ab9b6] bg-white px-4 py-2.5 text-[#183c43] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#087d70]" />
          <button className="brand-primary px-6 py-2.5 font-medium disabled:opacity-60" type="submit" disabled={!signupEnabled || status === "sending"}>
            {status === "sending" ? t("正在提交…", "Submitting…") : t("订阅更新", "Subscribe")}
          </button>
        </div>
        <div className="pointer-events-none absolute h-0 w-0 overflow-hidden" aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
        <div className="mt-3 flex flex-wrap items-baseline justify-center gap-x-2 gap-y-1 text-sm">
          <label className="inline-flex items-center gap-2 text-left"><input type="checkbox" name="consent" required disabled={!signupEnabled} className="accent-[#087d70]" />
            {t("我同意接收邮件更新，可随时退订。", "I agree to receive email updates and may unsubscribe at any time.")}</label>
          <Link className="text-[#087d70] underline underline-offset-2" href={localePath("/privacy", locale)}>{t("隐私政策", "Privacy policy")}</Link>
        </div>
        <p role="status" className="mt-2 min-h-[1.3em] text-sm">
          {!signupEnabled && t("邮件订阅服务即将开放。", "Email subscriptions are coming soon.")}
          {status === "success" && t("如需确认，请查收邮件并按链接操作。", "If confirmation is needed, check your email for the link.")}
          {status === "invalid" && t("请核对邮箱与订阅同意后再试。", "Check your email address and consent, then try again.")}
          {status === "error" && t("暂时无法发送确认邮件，请稍后重试。", "We couldn't send a confirmation email. Please try again later.")}
        </p>
      </form>
    </div>
  </section>;
}
