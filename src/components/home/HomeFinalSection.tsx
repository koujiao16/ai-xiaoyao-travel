import rhythm from "@/components/site/MarketingRhythm.module.css";
import { SectionIcon } from "@/components/ui/SectionIcon";
import { ProposalForm } from "@/components/contact/ProposalForm";
import type { SiteLocale } from "@/lib/locale-paths";

/**
 * Homepage inquiry (English and Chinese).
 */
export function HomeFinalSection({ locale }: { locale: SiteLocale }) {
  const isZh = locale === "zh";
  return (
    <section id="request-proposal" aria-labelledby="home-final-cta-heading" className={`${rhythm.module} bg-[#F7F7F4] px-5 text-center text-[#262626] sm:px-8`}>
      <div className="mx-auto max-w-4xl">
        <p className="flex items-center justify-center gap-3 text-xs font-medium tracking-[0.18em] text-[#62625d]"><SectionIcon theme="proposal" />{isZh ? "合作从这里开始" : "LET'S WORK TOGETHER"}</p>
        <h2 id="home-final-cta-heading" className="mx-auto mt-5 max-w-3xl text-[clamp(2rem,4.5vw,4rem)] font-medium leading-[1.15] tracking-tight [text-wrap:balance]">
          {isZh ? "让我们一起打造下一段中国之旅。" : "Let's build your next China journey."}
        </h2>
        <p className={`${rhythm.body} mx-auto max-w-2xl text-base leading-relaxed text-[#62625d] sm:text-lg`}>
          {isZh ? "告诉我们您的团队需求，由专业本地团队为您制定合适的旅行方案。" : "Tell us your plans. Our local team will take care of the details."}
        </p>
        <div className={`${rhythm.body} mx-auto max-w-2xl rounded-[22px] border border-[#b6cdcf] bg-white p-5 sm:p-7`}>
          <p className="mb-5 text-left text-sm leading-relaxed text-[#62625d]">
            {isZh ? "填写团队信息，再到 WhatsApp 或邮件应用中核对并发送草稿。" : "Enter your group details, then review and send the draft in WhatsApp or your email app."}
          </p>
          <ProposalForm isZh={isZh} />
        </div>
      </div>
    </section>
  );
}
