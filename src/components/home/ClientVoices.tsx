import { existsSync } from "node:fs";
import path from "node:path";
import { clientVoices, isPublishableVoice } from "@/lib/client-voices";
import type { SiteLocale } from "@/lib/locale-paths";
import { ClientVoicesGallery } from "./ClientVoicesGallery";

export function ClientVoices({ locale }: { locale: SiteLocale }) {
  const items = clientVoices.filter(item => isPublishableVoice(item) && [item.image, item.previewImage].every(image => !image || existsSync(path.join(process.cwd(), "public", image))));
  // No verified material means no empty section or made-up testimonials on the public page.
  if (!items.length) return null;
  return <ClientVoicesGallery items={items} locale={locale} />;
}
