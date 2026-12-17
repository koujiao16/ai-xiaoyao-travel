import rhythm from "@/components/site/MarketingRhythm.module.css";
import { Container } from "@/components/ui/Container";
import { SectionIcon } from "@/components/ui/SectionIcon";
import type { SiteLocale } from "@/lib/locale-paths";

/** Operational confirmation checklist, not an unconditional product inclusion. */
export function XiaoyaoStandard({ locale, children }: { locale: SiteLocale; children?: React.ReactNode }) {
  const isZh = locale === "zh";
  const items = isZh ? [
    ["规范车辆与随车关怀", "核实车辆规范；随车用品按团队清单确认。"],
    ["酒店预检与入住协调", "酒店核查与入住安排在方案阶段逐项确认。"],
    ["团队执行与现场管理", "景区预约、餐饮检查及行程协调按团队落实确认。"],
    ["行后质量回访", "与合作方确认反馈收集、回访及改进方式。"],
  ] : [
    ["Fleet & Comfort", "Check vehicle requirements; confirm onboard supplies for each group."],
    ["Hotel Readiness", "Confirm hotel checks and check-in arrangements during planning."],
    ["On-Tour Operations", "Confirm attraction bookings, dining checks and on-site coordination."],
    ["Quality Follow-Up", "Agree feedback collection, follow-up and improvement processes with partners."],
  ];
  return <section id="xiaoyao-standard" aria-labelledby="standard-heading" className={`${rhythm.module} bg-[#F7F7F4] text-[#262626]`}>
    <Container><h2 id="standard-heading" className="text-lg font-medium">{isZh ? "逍遥接待标准" : "The Xiaoyao Standard"}</h2>
      <p className="mt-2 text-xs leading-relaxed text-[#62625d]">{isZh ? "运营沟通与核查重点；具体流程及配置须逐团确认，不代表所有产品无条件包含。" : "Operational planning and verification priorities. Processes and configurations require group-specific confirmation, not unconditional inclusion in every product."}</p>
      <div className={`${rhythm.body} grid gap-5 sm:grid-cols-2 lg:grid-cols-4`}>{items.map(([title,text],i)=><div key={title} className="flex items-start gap-3"><SectionIcon theme={(["journey","destination","network","proposal"] as const)[i]} /><div className="min-w-0"><h3 className="text-sm font-medium">{title}</h3><p className="mt-1 text-xs leading-relaxed text-[#62625d]">{text}</p></div></div>)}</div>
    </Container>
    {children}
  </section>;
}
