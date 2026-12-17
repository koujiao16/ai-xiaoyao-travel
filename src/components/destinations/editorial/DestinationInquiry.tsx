"use client";

import { useState } from "react";
import { CONTACT_WHATSAPP_URL } from "@/lib/contact";
import styles from "./DestinationEditorial.module.css";

const groups = [
  ["入境团队", "Inbound group"], ["研学旅行", "Educational travel"],
  ["企业会奖", "Corporate incentive"], ["定制接待", "Tailored ground services"],
] as const;

export function DestinationInquiry({ destination, isZh }: { destination: string; isZh: boolean }) {
  const [interest, setInterest] = useState("");
  const selected = groups.find(([, value]) => value === interest);
  const message = isZh
    ? `您好，我想咨询${destination}地接与定制方案。${selected ? `\n需求：${selected[0]}` : ""}`
    : `Hello Xiaoyao Travel, I’d like to discuss a proposal for ${destination}.${selected ? `\nInterest: ${selected[1]}` : ""}`;
  return <div className={styles.whatsapp}>
    <label>{isZh ? "您的团队需求（可选）" : "Group requirements (optional)"}
      <select value={interest} onChange={event => setInterest(event.currentTarget.value)}>
        <option value="">{isZh ? "请选择" : "Choose an option"}</option>
        {groups.map(([zh, en]) => <option key={en} value={en}>{isZh ? zh : en}</option>)}
      </select>
    </label>
    <a href={`${CONTACT_WHATSAPP_URL}?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer" className={styles.outline}>
      {isZh ? "WhatsApp 联系" : "Contact on WhatsApp"}
    </a>
  </div>;
}
