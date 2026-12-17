import "server-only";
import { createHash } from "node:crypto";
import { attractionImageAttributions } from "@/lib/image-attributions";
import { getSupabasePublishableKey, getSupabaseUrl } from "@/lib/supabase/env";
import { imageApprovals } from "./approvals";
import type { PublicAttractionPhoto } from "./types";

type Row = { image_sha256?: string; alt?: string; description?: string; credit?: string; license_source?: string; source_page?: string; license_url?: string; modification?: string; id: string; name: string; province: string; city: string; image_url: string | null; published?: boolean };
const MAX_BYTES = 8 * 1024 * 1024;

function allowedImageUrl(raw: string, base: string) {
  try {
    const url = new URL(raw), project = new URL(base);
    return url.protocol === "https:" && url.origin === project.origin &&
      url.pathname.startsWith("/storage/v1/object/public/media/") && !url.search && !url.username && !url.password;
  } catch { return false; }
}

// Explicit DTO construction: never return database rows, keywords, notes or errors.
export async function readPublicAttractionPhotos(ids: string[]): Promise<PublicAttractionPhoto[]> {
  const base = getSupabaseUrl(), key = getSupabasePublishableKey();
  if (!base || !key) return [];
  const approvals = imageApprovals.filter(a => ids.includes(a.id));
  if (!ids.length) return [];
  let compatibilityMode = false;
  try {
    const init = { headers: { apikey: key }, signal: AbortSignal.timeout(20000), cache: "no-store" as const };
    let response = await fetch(`${base}/rest/v1/rpc/public_attraction_images`, {
      ...init, method: "POST", headers: { ...init.headers, "Content-Type": "application/json" },
      body: JSON.stringify({ attraction_ids: ids }),
    });
    // Compatibility only while the production migration is pending. This query
    // reads an explicit safe column list using the public key, never service_role.
    if (!response.ok) {
      const error = await response.json().catch(() => ({}));
      if (error.code !== "PGRST202" && error.code !== "42883") return [];
      compatibilityMode = true;
      if (!approvals.length) return [];
      const query = new URLSearchParams({ select: "id,name,province,city,image_url,published", published: "eq.true", id: `in.(${approvals.map(a => a.id).join(",")})` });
      response = await fetch(`${base}/rest/v1/attractions?${query}`, { ...init, signal: AbortSignal.timeout(20000) });
    }
    if (!response.ok) return [];
    const rows = await response.json() as Row[];
    if (!Array.isArray(rows)) return [];
    const result = await Promise.all(ids.map(async id => {
      const row = rows.find(r => r.id === id);
      const approval = approvals.find(a => a.id === id);
      const local = approval && attractionImageAttributions.find(a => a.id === approval.slug);
      const attribution = compatibilityMode ? local : row && {
        nameZh: row.alt || "", nameEn: "", credit: row.credit || "",
        license: row.license_source || "", licenseUrl: row.license_url || "",
        sourcePage: row.source_page || "", modification: row.modification || "",
      };
      const expectedHash = compatibilityMode ? approval?.sha256 : row?.image_sha256;
      if (!row || row.published === false || !row.image_url || !attribution ||
          !expectedHash || !/^[0-9a-f]{64}$/.test(expectedHash) ||
          !attribution.credit || !attribution.modification || !attribution.license ||
          !attribution.sourcePage.startsWith("https://") || !attribution.licenseUrl.startsWith("https://") ||
          !allowedImageUrl(row.image_url, base)) return null;
      try {
        const image = await fetch(row.image_url, { signal: AbortSignal.timeout(20000), redirect: "error", cache: "no-store" });
        if (!image.ok || !image.headers.get("content-type")?.startsWith("image/")) return null;
        const reader = image.body?.getReader();
        if (!reader) return null;
        const hash = createHash("sha256"); let size = 0;
        try {
          while (true) {
            const { done, value } = await reader.read(); if (done) break;
            size += value.byteLength;
            if (size > MAX_BYTES) { await reader.cancel(); return null; }
            hash.update(value);
          }
        } finally { reader.releaseLock(); }
        if (!size || hash.digest("hex") !== expectedHash) return null;
        return {
          id: row.id, name: row.name, province: row.province, city: row.city,
          description: compatibilityMode ? "" : row.description || "", // Never use operational description.
          url: row.image_url, alt: compatibilityMode ? `${attribution.nameZh} / ${attribution.nameEn}` : attribution.nameZh,
          credit: attribution.credit, license: attribution.license, licenseUrl: attribution.licenseUrl,
          sourcePage: attribution.sourcePage, modification: attribution.modification,
        } satisfies PublicAttractionPhoto;
      } catch { return null; }
    }));
    return result.filter((p): p is PublicAttractionPhoto => p !== null);
  } catch { return []; }
}
