import { CONTACT_EMAIL, CONTACT_EMAIL_MAILTO } from "@/lib/contact";
import type { SiteLocale } from "@/lib/locale-paths";
import { newsletterPrivacyVersion } from "@/lib/newsletter/settings";

export function PrivacyPage({ locale }: { locale: SiteLocale }) {
  const zh = locale === "zh";
  return <main className="mx-auto max-w-3xl space-y-6 px-6 py-16 leading-relaxed text-[#183c43]">
    <h1 className="text-4xl">{zh ? "邮件订阅隐私政策" : "Newsletter Privacy Policy"}</h1>
    <p>{zh ? "版本" : "Version"} {newsletterPrivacyVersion}</p>
    <p>{zh
      ? "爱逍遥旅游使用您的邮箱发送订阅确认及您选择接收的旅行资讯。我们记录提交页面、语言、同意及确认时间、退订状态，并使用短期的加密摘要限制重复提交。"
      : "Xiaoyao Travel uses your email address to confirm your request and send the travel updates you choose to receive. We record the source page, language, consent and confirmation times, and subscription status. We use short-lived keyed request identifiers to limit repeated submissions."}</p>
    <p>{zh
      ? "订阅记录由授权管理员管理，邮件由事务邮件服务商投递。每次资讯邮件应提供退订链接；退订后保留必要的停发记录。"
      : "Authorised staff manage subscription records and a transactional email provider delivers confirmation emails. Updates include an unsubscribe link. We retain a record of opt-outs so we can honour them."}</p>
    <p>{zh ? "如有订阅隐私或数据请求，请邮件联系 " : "For newsletter privacy inquiries or data requests, email "}<a className="underline" href={CONTACT_EMAIL_MAILTO}>{CONTACT_EMAIL}</a>{zh ? "。" : "."}</p>
  </main>;
}
