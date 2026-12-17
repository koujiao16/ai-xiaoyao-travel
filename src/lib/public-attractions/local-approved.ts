import { imageApprovals } from "./approvals";
import { attractionImageAttributions } from "@/lib/image-attributions";
import type { PublicAttractionPhoto } from "./types";

// Reuse the six existing, byte-reviewed local copies while the live library loads.
// This is an image/UUID reference, not a second attraction database or a new upload.
export const localApprovedPhotos: PublicAttractionPhoto[] = imageApprovals.flatMap(approval => {
 const a = attractionImageAttributions.find(item => item.id === approval.slug);
 if (!a) return [];
 return [{ id: approval.id, name: a.nameZh,
  province: approval.slug.startsWith("henan-") ? "河南" : "陕西",
  city: approval.slug === "henan-longmen-grottoes" ? "洛阳" : ["hukou", "baota-mountain"].includes(approval.slug) ? "延安" : "西安",
  description: "", url: a.imageSrc, alt: `${a.nameZh} / ${a.nameEn}`,
  credit: a.credit, license: a.license, licenseUrl: a.licenseUrl, sourcePage: a.sourcePage, modification: a.modification,
 }];
});
