export const newsletterPrivacyVersion = "2026-12-07";
export const newsletterStatuses = ["pending", "confirmed", "unsubscribed"] as const;

export function normalizeNewsletterEmail(input: unknown) {
  if (typeof input !== "string") return null;
  const email = input.trim().toLowerCase();
  if (email.length > 254 || (email.split("@")[0]?.length ?? 0) > 64) return null;
  if (!/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-z0-9](?:[-a-z0-9]*[a-z0-9])?\.)+[a-z]{2,63}$/.test(email)) return null;
  const local = email.split("@")[0];
  return !local.startsWith(".") && !local.endsWith(".") && !local.includes("..") ? email : null;
}
