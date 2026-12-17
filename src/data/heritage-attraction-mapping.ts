import type { DayPhotoSelection } from "@/lib/public-attractions/types";

// UUIDs verified against the existing attractions table. Array order is editorial order.
// Missing/uncleared sights remain linked so approved images can be added later.
export const heritageAttractionMapping: Record<number, DayPhotoSelection> = {
  1: { attractionIds: [] },
  2: { attractionIds: ["859d41eb-0d64-4be9-8406-313ffd67d1d1"] }, // Yucha: no HD image
  3: { attractionIds: ["8ab794ce-7775-4170-b086-4dd50ffe1266", "f8e1de90-c14d-4fc0-a9c1-cdb8c6f16524"] },
  4: { attractionIds: ["2daa8e9b-ba69-49e3-8328-686b117b56dc", "21838327-a8a1-4238-9e77-35694c3e0705"], coverAttractionId: "2daa8e9b-ba69-49e3-8328-686b117b56dc" },
  5: { attractionIds: ["a1e13bcd-53da-455c-9cee-5148cbd422ed", "ecf407f7-41b3-4972-bdfe-9f3016cb21d9", "34ea82cf-0320-43cc-bf22-192f4197a1f9", "0b45d0f3-20ff-46f5-b658-29e4516df27a", "341b0d31-7de7-46ac-863b-4452dc32c291"] },
  6: { attractionIds: ["5ca6e610-1309-478f-be04-0428672cb406", "b9f2556e-ff35-43a7-9438-a49086dfa51f"] },
  7: { attractionIds: ["2492e32c-671e-4fc3-a461-5f4ad142056e"] },
  8: { attractionIds: [] },
};
