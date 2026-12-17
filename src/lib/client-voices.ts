/** Add only permission-cleared, redacted screenshots and faithful excerpts. */
export type ClientVoice = {
  id: string;
  image: string;
  previewImage?: string;
  width?: number;
  height?: number;
  translated?: Partial<Record<"zh" | "en", boolean>>;
  excerpt: { zh: string; en: string };
  source: { zh: string; en: string };
  kind: "direct" | "platform" | "handwritten";
  project?: { zh: string; en: string };
  approved: boolean;
  privacyCleared: boolean;
};
type ReviewedVoice = Omit<ClientVoice, "image" | "previewImage" | "approved" | "privacyCleared">;

function approvedVoice(voice: ReviewedVoice): ClientVoice {
  const base = `/images/client-voices/${voice.id}`;
  return { ...voice, image: `${base}.webp`, previewImage: `${base}-preview.webp`, approved: true, privacyCleared: true };
}

const handwritten = { zh: "手写客户反馈表", en: "Handwritten guest feedback" };
const wechat = { zh: "微信反馈", en: "WeChat feedback" };

export const clientVoices: ClientVoice[] = [
  approvedVoice({
    id: "xian-english-wechat", kind: "direct", source: wechat,
    width: 546, height: 340, translated: { zh: true },
    excerpt: {
      zh: "他非常友善、耐心，为我们在西安的三天旅行带来了很棒的体验。",
      en: "he is very nice patience and provides us great tour experience for the 3 days in Xi’an.",
    },
  }),
  approvedVoice({
    id: "handwritten-01", kind: "handwritten", source: handwritten,
    width: 1280, height: 1707, translated: { en: true },
    excerpt: {
      zh: "导游司机服务好！热情！讲解认真细致！非常满意。",
      en: "The guide and driver provided excellent, warm service. The explanations were thoughtful and detailed. We were very satisfied.",
    },
  }),
  approvedVoice({
    id: "handwritten-02", kind: "handwritten", source: handwritten,
    width: 1439, height: 1919, translated: { en: true },
    excerpt: {
      zh: "讲解引人入胜，行程安排合理，处处为游客着想，细心周到，待人热情。",
      en: "The explanations were engaging, the itinerary was well planned, and the guide was considerate, attentive and warm.",
    },
  }),
  approvedVoice({
    id: "qinling-wechat", kind: "direct", source: { zh: "微信反馈 · 团队体验转述", en: "WeChat feedback · Relayed group experience" },
    width: 756, height: 670, translated: { en: true },
    excerpt: {
      zh: "还是要感谢你制定的旅游计划，卡点精准，省时省力，全程愉快又轻松！",
      en: "Thank you for planning the trip. The timing was spot on, which saved time and effort and made the whole trip enjoyable and easy.",
    },
  }),
  approvedVoice({
    id: "handwritten-03", kind: "handwritten", source: handwritten,
    width: 1280, height: 1707, translated: { en: true },
    excerpt: {
      zh: "讲解超赞，知识丰富，风趣幽默。",
      en: "The explanations were excellent, knowledgeable and humorous.",
    },
  }),
  approvedVoice({
    id: "handwritten-04", kind: "handwritten", source: handwritten,
    width: 1028, height: 1506, translated: { en: true },
    excerpt: {
      zh: "表单勾选：导游服务、司机服务、餐饮服务、酒店服务及总体服务均为优秀。",
      en: "The form marks guide service, driver service, dining, hotels and overall service as excellent.",
    },
  }),
];
export function isPublishableVoice(voice: ClientVoice) {
  return voice.approved && voice.privacyCleared && isPublicVoiceImage(voice.image) && (!voice.previewImage || isPublicVoiceImage(voice.previewImage)) && Boolean(voice.excerpt.zh.trim() && voice.excerpt.en.trim() && voice.source.zh.trim() && voice.source.en.trim());
}

export function isPublicVoiceImage(image: string) {
  return /^\/images\/client-voices\/[a-z0-9][a-z0-9-]*\.(webp|png|jpg|jpeg)$/i.test(image);
}
