import "server-only";
import { createHash, createHmac, randomBytes } from "node:crypto";
import { createServiceSupabaseClient } from "@/lib/admin/server-media";
import { siteOrigin } from "@/lib/marketing-seo";
import { isSupabaseSecretConfigured } from "@/lib/supabase/env";
import { newsletterPrivacyVersion, normalizeNewsletterEmail } from "./settings";
import type { SiteLocale } from "@/lib/locale-paths";

const callback = "/newsletter/action";
export const newsletterTokenHash = (token: string) => createHash("sha256").update(token).digest("hex");
export const isNewsletterToken = (token: unknown): token is string =>
  typeof token === "string" && /^[A-Za-z0-9_-]{43}$/.test(token);
export const newsletterReady = () => Boolean(
  process.env.NEWSLETTER_SIGNUPS_ENABLED === "true" &&
  isSupabaseSecretConfigured() && process.env.RESEND_API_KEY && process.env.NEWSLETTER_FROM &&
  (process.env.NEWSLETTER_RATE_SECRET?.length ?? 0) >= 32
);

export function readNewsletterRequest(input: unknown, now: number) {
  if (!input || typeof input !== "object") return null;
  const { email, consent, source, language, website, started } = input as Record<string, unknown>;
  const normalized = normalizeNewsletterEmail(email);
  if (!normalized || consent !== true || (language !== "zh" && language !== "en") ||
    typeof source !== "string" || !/^\/[A-Za-z0-9/_-]{0,179}$/.test(source) || source.includes("//") ||
    website !== "" || typeof started !== "number" || !Number.isFinite(started) || now - started < 1200) return null;
  if (/^\/(admin|xingcheng|baojia|api)(\/|$)/.test(source)) return null;
  return { email: normalized, source, language };
}

export function newsletterEmail(locale: SiteLocale, origin: string, confirm: string, stop: string) {
  const link = (action: string, token: string) =>
    `${origin}${locale === "zh" ? "/zh" : ""}${callback}#${new URLSearchParams({ action, token, lang: locale })}`;
  const confirmation = link("confirm", confirm);
  const unsubscribe = link("unsubscribe", stop);
  return locale === "zh" ? {
    subject: "请确认订阅爱逍遥旅游邮件",
    text: `打开下方页面并确认订阅。链接在 24 小时内有效。\n${confirmation}\n\n如果您没有提交订阅，可以忽略此邮件。\n取消订阅：${unsubscribe}`,
  } : {
    subject: "Confirm your Xiaoyao Travel subscription",
    text: `Open the page below to confirm your subscription. The link expires in 24 hours.\n${confirmation}\n\nIf you did not request these updates, you can ignore this email.\nUnsubscribe: ${unsubscribe}`,
  };
}

export async function requestNewsletter(input: NonNullable<ReturnType<typeof readNewsletterRequest>>, ip: string) {
  if (!newsletterReady()) throw new Error("Newsletter is not configured");
  const confirm = randomBytes(32).toString("base64url");
  const stop = randomBytes(32).toString("base64url");
  const confirmationHash = newsletterTokenHash(confirm);
  const supabase = createServiceSupabaseClient();
  const { data, error } = await supabase.rpc("newsletter_request", {
    p_email: input.email, p_source: input.source, p_language: input.language, p_version: newsletterPrivacyVersion,
    p_confirmation: confirmationHash, p_unsubscribe: newsletterTokenHash(stop),
    p_ip: createHmac("sha256", process.env.NEWSLETTER_RATE_SECRET!).update(ip).digest("hex"),
  }).abortSignal(AbortSignal.timeout(8_000));
  if (error) throw new Error("Subscription could not be recorded");
  if (!data) return;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `newsletter/${confirmationHash}`,
    },
    body: JSON.stringify({ from: process.env.NEWSLETTER_FROM, to: [input.email], ...newsletterEmail(input.language as SiteLocale, siteOrigin, confirm, stop) }),
    signal: AbortSignal.timeout(10_000),
    cache: "no-store",
  });
  if (!response.ok) throw new Error("Confirmation email could not be sent");
}

export async function changeNewsletter(action: "confirm" | "unsubscribe" | "admin_unsubscribe", token?: string, id?: string, actor?: string) {
  const { data, error } = await createServiceSupabaseClient().rpc("newsletter_apply", {
    p_action: action, p_hash: token ? newsletterTokenHash(token) : null, p_id: id ?? null, p_actor: actor ?? null,
  }).abortSignal(AbortSignal.timeout(8_000));
  if (error) throw new Error("Newsletter update failed");
  return data === true;
}

// Future fan-out jobs must query again at send time to honor recent opt-outs.
export function confirmedNewsletterRecipients() {
  return createServiceSupabaseClient().from("newsletter_subscribers")
    .select("id,email,language").eq("status", "confirmed").order("id");
}

export function isNewsletterJsonRequest(request: Request) {
  if (request.headers.get("content-type")?.split(";")[0]?.trim() !== "application/json") return false;
  if (request.headers.get("sec-fetch-site") === "cross-site") return false;
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const url = new URL(origin);
    // Next can normalize the local hostname in request.url behind a proxy.
    return url.origin === siteOrigin || url.origin === new URL(request.url).origin ||
      (request.headers.get("sec-fetch-site") === "same-origin" && url.host === request.headers.get("host"));
  } catch {
    return false;
  }
}
