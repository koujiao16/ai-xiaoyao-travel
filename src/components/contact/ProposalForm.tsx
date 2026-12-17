"use client";

import type { FormEvent } from "react";
import { CONTACT_EMAIL_MAILTO, CONTACT_WHATSAPP_URL } from "@/lib/contact";

type ProposalField = {
  name: string;
  label: string;
  placeholder: string;
  options?: readonly string[];
};

export function ProposalForm({ isZh }: { isZh: boolean }) {
  const t = (zh: string, en: string) => isZh ? zh : en;
  const fields: ProposalField[] = [
    {
      name: "destination",
      label: t("目的地", "Destination"),
      placeholder: t("请选择目的地", "Select a destination"),
      options: isZh ? ["陕西", "河南", "中国东北 · 黑龙江", "中国东北 · 吉林", "跨省联线", "其他／待定"] : ["Shaanxi", "Henan", "Northeast China · Heilongjiang", "Northeast China · Jilin", "Multi-city itinerary", "Other / to be confirmed"],
    },
    {
      name: "groupType",
      label: t("团队类型", "Group type"),
      placeholder: t("请选择团型", "Select a group type"),
      options: isZh ? ["入境团队", "研学旅行", "企业会奖", "邮轮团队", "定制小团", "其他／待定"] : ["Inbound group", "Educational travel", "Corporate / incentive", "Cruise group", "Private group", "Other / to be confirmed"],
    },
    { name: "dates", label: t("出行日期", "Travel dates"), placeholder: t("例如：2027 年 5 月，8 天", "e.g. May 2027, 8 days") },
    { name: "groupSize", label: t("出行人数", "Group size"), placeholder: t("例如：40–60 人", "e.g. 40–60 guests") },
    { name: "name", label: t("姓名", "Name"), placeholder: t("您的姓名", "Your name") },
    { name: "company", label: t("公司／机构", "Company / organisation"), placeholder: t("您的公司或机构", "Your company or organisation") },
    { name: "region", label: t("国家／地区", "Country / region"), placeholder: t("您所在的国家或地区", "Where your group is based") },
    { name: "contactMethod", label: t("联系方式", "Contact details"), placeholder: t("邮箱／WhatsApp／微信", "Email / WhatsApp / WeChat") },
  ];
  const messageLabel = t("需求说明", "Your requirements");
  const messagePlaceholder = t("请补充线路、住宿、预算或团队的其他需求。", "Tell us about your itinerary, accommodation, budget or other group needs.");

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = t("爱逍遥旅游 · 定制方案询盘", "Xiaoyao Travel · Itinerary inquiry");
    const lines = [...fields, { name: "message", label: messageLabel }].flatMap(({ name, label }) => {
      const value = String(data.get(name) ?? "").trim();
      return value ? [`${label}: ${value}`] : [];
    });
    const body = encodeURIComponent([subject, ...lines].join("\n"));
    const button = (event.nativeEvent as SubmitEvent).submitter;
    if (button?.getAttribute("value") === "email") {
      window.location.href = `${CONTACT_EMAIL_MAILTO}?subject=${encodeURIComponent(subject)}&body=${body}`;
    } else {
      window.open(`${CONTACT_WHATSAPP_URL}?text=${body}`, "_blank", "noopener,noreferrer");
    }
  }

  const input = "min-w-0 w-full rounded-xl border border-[#b6cdcf] bg-[#f7f7f4] px-4 py-2.5 text-sm text-[#262626] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#087d70]";
  return <form onSubmit={prepare} method="post" aria-labelledby="home-final-cta-heading" className="grid gap-4 text-left sm:grid-cols-2" style={{ colorScheme: "light" }}>
    {fields.map(field => <label className="grid min-w-0 gap-1.5 text-sm" key={field.name}>
      {field.label}
      {field.options ? <select className={input} name={field.name} defaultValue="">
        <option value="" disabled>{field.placeholder}</option>
        {field.options.map(option => <option key={option}>{option}</option>)}
      </select> : <input className={input} name={field.name} placeholder={field.placeholder} maxLength={120} />}
    </label>)}
    <label className="grid gap-1.5 text-sm sm:col-span-2">{messageLabel}
      <textarea className={input} name="message" placeholder={messagePlaceholder} rows={4} maxLength={600} />
    </label>
    <div className="flex flex-wrap gap-3 sm:col-span-2">
      <button type="submit" value="whatsapp" className="brand-primary px-4 py-2.5 text-sm">{t("打开 WhatsApp 草稿", "Open WhatsApp Draft")}</button>
      <button type="submit" value="email" className="rounded-full border border-[#b6cdcf] px-4 py-2.5 text-sm text-[#183c43]">{t("打开邮件草稿", "Open Email Draft")}</button>
    </div>
  </form>
}
