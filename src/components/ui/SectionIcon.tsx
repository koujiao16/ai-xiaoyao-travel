import type { ReactNode } from "react";

export type SectionTheme = "work" | "destination" | "journey" | "network" | "proposal";
const shapes: Record<SectionTheme, ReactNode> = {
  work: <><path d="M4 9h16v11H4zM4 9 3 5l16-3 1 4-16 3ZM8 4l3 4m3-5 3 4" /><path d="m10 12 5 3-5 3z" /></>,
  destination: <><path d="m2 20 7-14 5 9 3-6 5 11H2ZM6 12l3 2 2-2m4 3 2 1 2-1" /><path d="M17 3v3m-1.5-1.5h3" /></>,
  journey: <><circle cx="6" cy="5" r="2" /><circle cx="18" cy="19" r="2" /><path d="M8 5h8a4 4 0 0 1 0 8H8a3 3 0 0 0 0 6h8" /></>,
  network: <><rect x="9" y="2" width="6" height="5" rx="1" /><rect x="2" y="17" width="6" height="5" rx="1" /><rect x="16" y="17" width="6" height="5" rx="1" /><path d="M12 7v5M5 17v-5h14v5" /></>,
  proposal: <><path d="m3 10 18-7-7 18-3-8-8-3Zm8 3L21 3" /></>,
};
export function SectionIcon({ theme }: { theme: SectionTheme }) {
  return <span aria-hidden="true" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e8f5f3] text-[#087d70]"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="h-[26px] w-[26px]">{shapes[theme]}</svg></span>;
}
