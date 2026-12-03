"use client";

import { useId, useState } from "react";

type Attraction = { id: string; name: string; province: string; city: string };

export function AttractionLookup({ items, value, onChange, disabled, allowNew = false }: {
  items: Attraction[]; value: string; onChange: (id: string) => void; disabled?: boolean; allowNew?: boolean;
}) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const selected = items.find(item => item.id === value);
  const normalize = (text: string) => text.normalize("NFKC").replace(/\s+/g, "").toLowerCase();
  const terms = query.trim().split(/\s+/).filter(Boolean).map(normalize);
  const matches = terms.length ? items.filter(item => terms.every(term => normalize(`${item.name} ${item.province} ${item.city}`).includes(term))).slice(0, 20) : [];
  const expanded = open && terms.length > 0 && !disabled;
  const choose = (target: string) => { onChange(target); setQuery(""); setOpen(false); setActive(0); };
  return <div className="my-3" style={{ colorScheme: "light" }}>
    <div className="flex items-center gap-3 mb-2">
      <span>{selected ? `已关联：${selected.name}（${[selected.province, selected.city].filter(Boolean).join(" · ")}）` : allowNew ? "新增为正式景区" : "尚未关联景区"}</span>
      {value && <button type="button" disabled={disabled} onClick={() => choose("")} className="text-sm underline">{allowNew ? "改为新增景区" : "清除关联"}</button>}
    </div>
    <div className="relative" onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
      <input aria-label="搜索关联景区" role="combobox" aria-autocomplete="list" aria-expanded={expanded} aria-controls={`${id}-results`} aria-activedescendant={expanded && matches[active] ? `${id}-${active}` : undefined}
        className="block border rounded p-2 w-full" style={{ background: "white", color: "#302a25" }} disabled={disabled} value={query} placeholder="输入景区名或城市，搜索后点击选择"
        onFocus={() => setOpen(true)} onChange={event => { setQuery(event.target.value); setOpen(true); setActive(0); }}
        onKeyDown={event => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Escape") setOpen(false);
          if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); setOpen(true); setActive(index => Math.max(0, Math.min(matches.length - 1, index + (event.key === "ArrowDown" ? 1 : -1)))); }
          if (event.key === "Enter" && expanded && matches[active]) { event.preventDefault(); choose(matches[active].id); }
        }} />
      {expanded && <ul id={`${id}-results`} role="listbox" aria-label="匹配景区" className="absolute z-20 w-full border rounded bg-white shadow-md" style={{ maxHeight: 280, overflowY: "auto", color: "#302a25" }}>
        {matches.map((item, index) => <li key={item.id} id={`${id}-${index}`} role="option" aria-selected={index === active}>
          <button type="button" className="block w-full text-left px-3 py-2" style={{ background: index === active ? "#f6eee8" : "white" }} onMouseEnter={() => setActive(index)} onClick={() => choose(item.id)}>{item.name}<span className="ml-2 text-sm text-gray-500">{[item.province, item.city].filter(Boolean).join(" · ")}</span></button>
        </li>)}
        {!matches.length && <li className="px-3 py-2 text-sm">未找到已入库景区，请更换关键词{allowNew ? "，或保持新增景区" : "；自定义景区需先审核名称描述"}。</li>}
      </ul>}
    </div>
  </div>;
}
