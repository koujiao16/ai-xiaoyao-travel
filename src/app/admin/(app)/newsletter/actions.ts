"use server";

import { revalidatePath } from "next/cache";
import { requireAdminUser } from "@/lib/admin/server-media";
import { isNewsletterUuid } from "@/lib/newsletter/admin";
import { changeNewsletter } from "@/lib/newsletter/server";

export async function stopNewsletterSubscription(data: FormData) {
  const { user } = await requireAdminUser();
  const id = String(data.get("id") ?? "");
  if (!isNewsletterUuid(id)) return;
  await changeNewsletter("admin_unsubscribe", undefined, id, user.id);
  revalidatePath("/admin/newsletter");
}
