"use client";

import "./xingcheng.css";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { LibraryItem } from "@/lib/xingcheng/types";
import { createCustomProject, isCustomProject } from "@/lib/xingcheng/custom-project";
import { MAX_ITINERARY_DAYS, QUOTE_ITINERARY_PREFIX, readItineraryTransfer } from "@/lib/xingcheng/itinerary-transfer";
import { ReviewDot } from "@/components/admin/ReviewDot";
import {
  DEFAULT_TRAVEL_REGION,
  resolveTravelRegion,
  TRAVEL_REGIONS,
  type TravelRegionFilter,
} from "@/lib/xingcheng/travel-regions";
import { routeName } from "@/data/xingcheng/library";
import { NO_LODGING_LABEL } from "@/data/xingcheng/accommodations";
import { LodgingSearch } from "@/components/ui/LodgingSearch";


const PRIORITY_ATTRACTION_IMAGES = new Set(["city-wall", "terracotta", "huashan"]);

type DayPlan = {
  id: number;
  items: string[];
  query: string;
  touched: boolean;
  meals: string[];
  lodging: string;
  photoItems: string[];
  descriptions?: Record<string, string>;
};

const initialDays: DayPlan[] = [
  { id: 1, items: ["pickup"], query: "", touched: false, meals: [], lodging: "西安", photoItems: [] },
  { id: 2, items: ["city-wall", "huashan"], query: "", touched: false, meals: ["早餐"], lodging: "西安", photoItems: [] },
  { id: 3, items: ["dropoff"], query: "", touched: false, meals: ["早餐"], lodging: NO_LODGING_LABEL, photoItems: [] },
];

type Props = {
  library: LibraryItem[];
  lodgingOptions: string[];
  dataSource?: "supabase" | "local";
};

export function XingchengBuilder({ library, lodgingOptions, dataSource = "local" }: Props) {
  const [tripName, setTripName] = useState("西安华山3日游");
  const [selectedRegion, setSelectedRegion] = useState<TravelRegionFilter>(DEFAULT_TRAVEL_REGION);
  const [customProjects, setCustomProjects] = useState<LibraryItem[]>([]);
  const [localPhotos, setLocalPhotos] = useState<Record<string, { file: File; url: string }>>({});
  const photoRef = useRef<Record<string, { file: File; url: string }>>({});
  const photoInput = useRef<HTMLInputElement>(null);
  const uploadTarget = useRef("");
  const [imageRetry, setImageRetry] = useState(false);
  const [imageSubmitting, setImageSubmitting] = useState(false);
  useEffect(() => () => { Object.values(photoRef.current).forEach(p => URL.revokeObjectURL(p.url)); }, []);
  const safeLibrary = useMemo(() => [...library, ...customProjects].map(item => localPhotos[item.id] ? { ...item, image: localPhotos[item.id].url, imageCredit: "", imageLicenseSource: "" } : item), [library, customProjects, localPhotos]);
  const safeLodging = useMemo(
    () => (lodgingOptions.length ? lodgingOptions : [NO_LODGING_LABEL]),
    [lodgingOptions],
  );
  const visibleLibrary = useMemo(
    () =>
      safeLibrary.filter(
        (item) =>
          item.kind === "服务" ||
          isCustomProject(item) ||
          resolveTravelRegion(item) === selectedRegion,
      ),
    [safeLibrary, selectedRegion],
  );
  const visibleLodging = useMemo(
    () =>
      safeLodging.filter(
        (name) =>
          name === NO_LODGING_LABEL ||
          resolveTravelRegion({ name }) === selectedRegion,
      ),
    [safeLodging, selectedRegion],
  );
  const [days, setDays] = useState<DayPlan[]>(initialDays);
  const [feeIncluded, setFeeIncluded] = useState("");
  const [feeExcluded, setFeeExcluded] = useState("");
  const [wordScript, setWordScript] = useState<"simplified" | "hongkongTraditional">("simplified");
  const [exporting, setExporting] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    const token = /^#quote=([a-f0-9-]{36})$/.exec(window.location.hash)?.[1];
    if (!token) return;
    try {
      const key = QUOTE_ITINERARY_PREFIX + token;
      const draft = readItineraryTransfer(localStorage.getItem(key));
      const available = new Set(library.map(item => item.id));
      const custom = new Map<string, LibraryItem>();
      const imported = draft.days.map(({ projects, meals, lodging }, index): DayPlan => ({
        id: index + 1, query: "", touched: false, meals, lodging, photoItems: [],
        items: projects.map(item => {
          if (available.has(item.id)) return item.id;
          const entry = custom.get(item.id) ?? createCustomProject(item.name);
          if (!entry) return item.id;
          if (item.kind === "服务") entry.kind = "服务";
          custom.set(item.id, entry);
          return entry.id;
        }),
      }));
      localStorage.removeItem(key);
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      setCustomProjects([...custom.values()]);
      setTripName(draft.name);
      setSelectedRegion(draft.region);
      setDays(imported);
      setMessage("已导入报价行程，可继续编辑并生成 Word 文档。");
    } catch {
      setMessage("未能导入行程，请返回报价页重新点击“生成行程”。");
    }
  }, [library]);
  const pickImage = (id: string) => { uploadTarget.current = id; photoInput.current?.click(); };
  const chooseImage = async (file?: File) => {
    const id = uploadTarget.current;
    if (!file || !id) return;
    if (!["image/jpeg","image/png","image/webp"].includes(file.type) || file.size > 8 * 1024 * 1024) { setMessage("请上传8MB以内的JPG、PNG或WebP"); return; }
    try {
      const bitmap = await createImageBitmap(file);
      const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale)); canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d"); if (!ctx) throw Error();
      ctx.fillStyle = "#fff"; ctx.fillRect(0,0,canvas.width,canvas.height); ctx.drawImage(bitmap,0,0,canvas.width,canvas.height); bitmap.close();
      const blob = await new Promise<Blob>((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error()),"image/jpeg",.85));
      if (blob.size > 3000000) throw Error();
      const photo = { file: new File([blob], "photo.jpg", { type: "image/jpeg" }), url: URL.createObjectURL(blob) };
      if (photoRef.current[id]) URL.revokeObjectURL(photoRef.current[id].url);
      photoRef.current = { ...photoRef.current, [id]: photo }; setLocalPhotos(photoRef.current);
      setBrokenImages(current => { const next = { ...current }; delete next[id]; return next; });
      setMessage("图片已用于本次行程；请勾选配图，生成文档时提交审核");
    } catch { setMessage("图片无法读取，请换一张图片"); }
  };
  const undoImage = (id: string) => {
    if (photoRef.current[id]) URL.revokeObjectURL(photoRef.current[id].url);
    const next = { ...photoRef.current }; delete next[id]; photoRef.current = next; setLocalPhotos(next);
    setBrokenImages(current => { const next = { ...current }; delete next[id]; return next; });
    if (![...library, ...customProjects].find(item=>item.id===id)?.image) setDays(current=>current.map(day=>({...day,photoItems:day.photoItems.filter(x=>x!==id)})));
  };
  const submitPhotoReviews = async () => {
    setImageSubmitting(true);
    let failed = false;
    const ids = new Set(days.flatMap(day=>day.items));
    for (const [id, photo] of Object.entries(photoRef.current)) {
      if (!ids.has(id)) continue;
      try {
        const form = new FormData(); form.set("slug",id); form.set("name",itemById[id]?.name || id); form.set("file",photo.file);
        const r = await fetch("/api/image-submissions",{method:"POST",body:form,signal:AbortSignal.timeout(30000)});
        if (!r.ok) throw Error();
      } catch { failed = true; }
    }
    setImageRetry(failed); setImageSubmitting(false);
    if (Object.keys(photoRef.current).some(id=>ids.has(id))) {
      setMessage(current=>current+(failed ? "；部分图片未提交成功，请重试" : "；图片已提交审核（重复图片不重复提交）"));
      window.dispatchEvent(new Event("reviews-changed"));
    }
  };
  const [reviewRetry, setReviewRetry] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const submitCustomReviews = async () => {
    const items = days.flatMap(day => day.items.map(id => {
      const item = itemById[id];
      return item && isCustomProject(item) ? { name: item.name, description: day.descriptions?.[id] ?? item.description } : null;
    })).filter((item): item is { name: string; description: string } => item !== null);
    if (!items.length) return;
    setSubmittingReview(true);
    try {
      const response = await fetch("/api/attraction-submissions", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, region: selectedRegion }), signal: AbortSignal.timeout(15000),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error);
      setReviewRetry(false);
      window.dispatchEvent(new Event("reviews-changed"));
      setMessage(`Word文档已生成；新增提交${result.submitted}项，已提交过${result.duplicates}项${result.skipped ? "，" + result.skipped + "项未填描述，未提交审核" : ""}`);
    } catch {
      setReviewRetry(true);
      setMessage("Word文档已生成，但自定义景区未全部提交成功，请点击重试");
    } finally { setSubmittingReview(false); }
  };
  const [brokenImages, setBrokenImages] = useState<Record<string, true>>({});
  const dragRef = useRef<{ dayId: number; itemId: string } | null>(null);

  const emptyDay = (id: number): DayPlan => ({
    id,
    items: [],
    query: "",
    touched: false,
    meals: [],
    lodging: id === 1 ? (safeLodging.find((x) => x !== NO_LODGING_LABEL) || "西安") : NO_LODGING_LABEL,
    photoItems: [],
  });

  const itemById = useMemo(
    () => Object.fromEntries(safeLibrary.map((item) => [item.id, item])),
    [safeLibrary],
  );

  const updateDay = (id: number, patch: Partial<DayPlan>) => {
    setDays((current) => current.map((day) => (day.id === id ? { ...day, ...patch } : day)));
  };

  const setDayCount = (count: number) => {
    setDays((current) =>
      Array.from({ length: count }, (_, index) => current[index] ?? emptyDay(index + 1)),
    );
  };

  const suggestionsFor = (day: DayPlan) => {
    const query = day.query.trim().toLowerCase();
    if (!query) return [];
    return visibleLibrary
      .filter((item) => !day.items.includes(item.id))
      .filter((item) =>
        [item.name, ...item.keywords].some((keyword) => keyword.toLowerCase().includes(query)),
      )
      .slice(0, 6);
  };

  const addItem = (day: DayPlan, itemId: string) => {
    updateDay(day.id, { items: [...day.items, itemId], query: "", touched: false });
  };

  const addCustomItem = (day: DayPlan) => {
    const item = createCustomProject(day.query);
    if (!item) return;
    setCustomProjects((current) => [...current, item]);
    addItem(day, item.id);
  };

  const removeItem = (day: DayPlan, itemId: string) => {
    const descriptions = { ...day.descriptions };
    delete descriptions[itemId];
    updateDay(day.id, {
      items: day.items.filter((id) => id !== itemId),
      photoItems: day.photoItems.filter((id) => id !== itemId),
      descriptions,
    });
  };

  const toggleMeal = (day: DayPlan, meal: string) => {
    const meals = day.meals.includes(meal)
      ? day.meals.filter((value) => value !== meal)
      : [...day.meals, meal];
    updateDay(day.id, { meals });
  };

  const togglePhoto = (day: DayPlan, itemId: string) => {
    if (day.photoItems.includes(itemId)) {
      updateDay(day.id, { photoItems: day.photoItems.filter((id) => id !== itemId) });
      return;
    }
    if (day.photoItems.length >= 3) {
      setMessage(`Day${day.id}最多只能选择3张项目图片`);
      return;
    }
    updateDay(day.id, { photoItems: [...day.photoItems, itemId] });
    setMessage("");
  };

  const dropItem = (day: DayPlan, targetId: string) => {
    const dragging = dragRef.current;
    if (!dragging || dragging.dayId !== day.id || dragging.itemId === targetId) return;
    const next = [...day.items];
    const from = next.indexOf(dragging.itemId);
    const to = next.indexOf(targetId);
    next.splice(from, 1);
    next.splice(to, 0, dragging.itemId);
    updateDay(day.id, { items: next });
    dragRef.current = null;
  };

  const validate = () => {
    const hasName = tripName.trim().length > 0;
    const nextDays = days.map((day) => ({
      ...day,
      touched: day.query.trim().length > 0 || day.items.length === 0,
    }));
    setDays(nextDays);
    if (!hasName) {
      setMessage("请先填写行程名称");
      return false;
    }
    if (nextDays.some((day) => day.query.trim().length > 0 || day.items.length === 0)) {
      setMessage("有项目尚未从联想结果中确认，请检查红色输入框");
      setTimeout(() => document.querySelector(".field-error")?.scrollIntoView({ behavior: "smooth", block: "center" }), 0);
      return false;
    }
    setMessage("");
    return true;
  };

  const copyLodging = async (day: DayPlan) => {
    if (!day.lodging || day.lodging === NO_LODGING_LABEL) return;
    try {
      await navigator.clipboard.writeText(day.lodging);
      setMessage(`Day${day.id}住宿已复制`);
    } catch {
      setMessage("复制失败，请手动复制");
    }
  };

  const exportDocx = async () => {
    if (!validate()) return;
    setExporting(true);
    try {
      const {
        AlignmentType,
        BorderStyle,
        Document,
        ImageRun,
        Packer,
        Paragraph,
        ShadingType,
        Table,
        TableCell,
        TableLayoutType,
        TableRow,
        TextRun,
        WidthType,
      } = await import("docx");
      let toWordText = (value: string) => value;
      if (wordScript === "hongkongTraditional") {
        const OpenCC = (await import("opencc-js")).default;
        const converter = OpenCC.Converter({ from: "cn", to: "hk" });
        toWordText = (value: string) => converter(value);
      }

      const photoBuffers = new Map<string, ArrayBuffer>();
      const photoIds = [...new Set(days.flatMap((day) => day.photoItems))];
      const webpToJpeg = async (buffer: ArrayBuffer) => {
        const bitmap = await createImageBitmap(new Blob([buffer], { type: "image/webp" }));
        const canvas = document.createElement("canvas");
        canvas.width = bitmap.width;
        canvas.height = bitmap.height;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("图片转换失败");
        context.drawImage(bitmap, 0, 0);
        const jpeg = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("图片转换失败"))), "image/jpeg", 0.86);
        });
        return jpeg.arrayBuffer();
      };
      await Promise.all(
        photoIds.map(async (id) => {
          const item = itemById[id];
          if (!item?.image) return;
          const response = await fetch(item.image);
          if (!response.ok) throw new Error("图片读取失败");
          const raw = await response.arrayBuffer();
          photoBuffers.set(id, item.image.endsWith(".webp") ? await webpToJpeg(raw) : raw);
        }),
      );

      const border = { style: BorderStyle.SINGLE, size: 10, color: "C8B6A4" };
      const zeroSpacing = { before: 0, after: 0, line: 240 };
      const tableSeparator = () =>
        new Paragraph({
          spacing: { before: 0, after: 0, line: 1 },
          children: [new TextRun({ text: "", size: 1 })],
        });
      const formatLodgingLabel = (lodging: string) => toWordText(lodging === "不住宿" ? "不住宿" : `住：${lodging}`);
      const feeBodyParagraphs = (text: string) => {
        const lines = text.trim() ? text.replace(/\r\n/g, "\n").split("\n") : ["暂无说明"];
        return lines.map(
          (line) =>
            new Paragraph({
              spacing: zeroSpacing,
              children: [new TextRun({ text: line.length ? toWordText(line) : " " })],
            }),
        );
      };
      const buildFeeTable = (title: string, text: string) =>
        new Table({
          width: { size: 10000, type: WidthType.DXA },
          layout: TableLayoutType.FIXED,
          columnWidths: [10000],
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  width: { size: 10000, type: WidthType.DXA },
                  borders: { top: border, bottom: border, left: border, right: border },
                  shading: { fill: "8B3E2F", type: ShadingType.CLEAR },
                  margins: { top: 170, bottom: 170, left: 200, right: 200 },
                  children: [
                    new Paragraph({
                      spacing: zeroSpacing,
                      children: [new TextRun({ text: toWordText(title), bold: true, size: 27, color: "FFFFFF" })],
                    }),
                  ],
                }),
              ],
            }),
            new TableRow({
              children: [
                new TableCell({
                  width: { size: 10000, type: WidthType.DXA },
                  borders: { top: border, bottom: border, left: border, right: border },
                  margins: { top: 140, bottom: 140, left: 200, right: 200 },
                  children: feeBodyParagraphs(text),
                }),
              ],
            }),
          ],
        });

      const summaryColumnWidths = [900, 5200, 2000, 1900];
      const summaryTable = new Table({
        width: { size: 10000, type: WidthType.DXA },
        layout: TableLayoutType.FIXED,
        columnWidths: summaryColumnWidths,
        rows: [
          new TableRow({
            children: [
              new TableCell({
                columnSpan: 4,
                width: { size: 10000, type: WidthType.DXA },
                borders: { top: border, bottom: border, left: border, right: border },
                shading: { fill: "8B3E2F", type: ShadingType.CLEAR },
                margins: { top: 170, bottom: 170, left: 200, right: 200 },
                children: [
                  new Paragraph({
                    spacing: zeroSpacing,
                    children: [new TextRun({ text: toWordText("简版行程安排"), bold: true, size: 27, color: "FFFFFF" })],
                  }),
                ],
              }),
            ],
          }),
          ...days.map((day) => {
            const selected = day.items
              .map((id) => itemById[id])
              .filter((item): item is NonNullable<typeof item> => Boolean(item));
            const route = toWordText(selected.map((item) => routeName(item)).join(" → ") || "待安排");
            const meals = toWordText(day.meals.length ? day.meals.join("、") : "不含餐");
            return new TableRow({
              children: [
                new TableCell({
                  width: { size: summaryColumnWidths[0], type: WidthType.DXA },
                  borders: { top: border, bottom: border, left: border, right: border },
                  margins: { top: 100, bottom: 100, left: 120, right: 120 },
                  children: [
                    new Paragraph({
                      spacing: zeroSpacing,
                      children: [new TextRun({ text: `D${day.id}`, bold: true })],
                    }),
                  ],
                }),
                new TableCell({
                  width: { size: summaryColumnWidths[1], type: WidthType.DXA },
                  borders: { top: border, bottom: border, left: border, right: border },
                  margins: { top: 100, bottom: 100, left: 120, right: 120 },
                  children: [
                    new Paragraph({
                      spacing: zeroSpacing,
                      children: [new TextRun({ text: route })],
                    }),
                  ],
                }),
                new TableCell({
                  width: { size: summaryColumnWidths[2], type: WidthType.DXA },
                  borders: { top: border, bottom: border, left: border, right: border },
                  margins: { top: 100, bottom: 100, left: 120, right: 120 },
                  children: [
                    new Paragraph({
                      spacing: zeroSpacing,
                      children: [new TextRun({ text: meals })],
                    }),
                  ],
                }),
                new TableCell({
                  width: { size: summaryColumnWidths[3], type: WidthType.DXA },
                  borders: { top: border, bottom: border, left: border, right: border },
                  margins: { top: 100, bottom: 100, left: 120, right: 120 },
                  children: [
                    new Paragraph({
                      spacing: zeroSpacing,
                      children: [new TextRun({ text: formatLodgingLabel(day.lodging) })],
                    }),
                  ],
                }),
              ],
            });
          }),
        ],
      });

      const children: Array<InstanceType<typeof Paragraph> | InstanceType<typeof Table>> = [
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { after: 200 },
          children: [new TextRun({ text: toWordText(tripName.trim()), bold: true, size: 36, color: "2E2924" })],
        }),
        summaryTable,
      ];

      days.forEach((day) => {
        const selected = day.items
          .map((id) => itemById[id])
          .filter((item): item is NonNullable<typeof item> => Boolean(item));
        const detailContent: Array<InstanceType<typeof Paragraph> | InstanceType<typeof Table>> = [];

        const narrativeRuns: InstanceType<typeof TextRun>[] = [];
        selected.forEach((item, index) => {
          narrativeRuns.push(new TextRun({ text: toWordText(`【${item.name}】`), bold: true, color: "8B3E2F" }));
          if (item.duration) {
            narrativeRuns.push(new TextRun({ text: toWordText(`（游览${item.duration}）`), bold: true, color: "37322E" }));
          }
          const description = day.descriptions?.[item.id] ?? item.description;
          if (description.trim()) {
            narrativeRuns.push(new TextRun({ text: toWordText(description.trim()), color: "37322E" }));
          }
          if (index < selected.length - 1) {
            narrativeRuns.push(new TextRun({ text: toWordText("；"), color: "37322E" }));
          }
        });
        detailContent.push(
          new Paragraph({
            spacing: { before: 60, after: 60, line: 360 },
            children: narrativeRuns.length
              ? narrativeRuns
              : [new TextRun({ text: toWordText("当天行程待安排。"), color: "37322E" })],
          }),
        );

        const dayPhotos = day.photoItems
          .map((id) => itemById[id])
          .filter((item) => item?.image && photoBuffers.has(item.id))
          .slice(0, 3);
        if (dayPhotos.length) {
          const imageWidth = dayPhotos.length === 1 ? 420 : dayPhotos.length === 2 ? 260 : 165;
          const imageHeight = Math.round(imageWidth * 0.64);
          detailContent.push(
            new Paragraph({
              spacing: { before: 180, after: 100 },
              children: [new TextRun({ text: toWordText("行程图片"), bold: true, color: "8B3E2F" })],
            }),
            new Table({
              width: { size: 100, type: WidthType.PERCENTAGE },
              rows: [
                new TableRow({
                  children: dayPhotos.map((item) =>
                    new TableCell({
                      width: { size: Math.floor(100 / dayPhotos.length), type: WidthType.PERCENTAGE },
                      borders: {
                        top: { style: BorderStyle.SINGLE, size: 6, color: "E3D8CD" },
                        bottom: { style: BorderStyle.SINGLE, size: 6, color: "E3D8CD" },
                        left: { style: BorderStyle.SINGLE, size: 6, color: "E3D8CD" },
                        right: { style: BorderStyle.SINGLE, size: 6, color: "E3D8CD" },
                      },
                      margins: { top: 100, bottom: 100, left: 80, right: 80 },
                      children: [
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          children: [
                            new ImageRun({
                              type: "jpg",
                              data: photoBuffers.get(item.id)!,
                              transformation: { width: imageWidth, height: imageHeight },
                            }),
                          ],
                        }),
                        new Paragraph({
                          alignment: AlignmentType.CENTER,
                          spacing: { before: 70 },
                          children: [new TextRun({ text: toWordText(item.name), bold: true, size: 18, color: "5F5851" })],
                        }),
                      ],
                    }),
                  ),
                }),
              ],
            }),
          );
        }

        children.push(
          tableSeparator(),
          new Table({
            width: { size: 10000, type: WidthType.DXA },
            layout: TableLayoutType.FIXED,
            columnWidths: [5000, 5000],
            rows: [
              new TableRow({
                children: [
                  new TableCell({
                    columnSpan: 2,
                    width: { size: 10000, type: WidthType.DXA },
                    borders: { top: border, bottom: border, left: border, right: border },
                    shading: { fill: "8B3E2F", type: ShadingType.CLEAR },
                    margins: { top: 170, bottom: 170, left: 200, right: 200 },
                    children: [
                      new Paragraph({
                        spacing: zeroSpacing,
                        children: [
                          new TextRun({
                            text: toWordText(`Day${day.id}  ${selected.map((item) => item.name).join(" · ")}`),
                            bold: true,
                            size: 27,
                            color: "FFFFFF",
                          }),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    width: { size: 5000, type: WidthType.DXA },
                    borders: { top: border, bottom: border, left: border, right: border },
                    shading: { fill: "F8F3EC", type: ShadingType.CLEAR },
                    margins: { top: 140, bottom: 140, left: 180, right: 180 },
                    children: [
                      new Paragraph({
                        spacing: zeroSpacing,
                        children: [
                          new TextRun({
                            text: toWordText(`用餐：${day.meals.length ? day.meals.join("、") : "不含餐"}`),
                            bold: true,
                          }),
                        ],
                      }),
                    ],
                  }),
                  new TableCell({
                    width: { size: 5000, type: WidthType.DXA },
                    borders: { top: border, bottom: border, left: border, right: border },
                    shading: { fill: "F8F3EC", type: ShadingType.CLEAR },
                    margins: { top: 140, bottom: 140, left: 180, right: 180 },
                    children: [
                      new Paragraph({
                        spacing: zeroSpacing,
                        children: [new TextRun({ text: toWordText(`住宿：${day.lodging}`), bold: true })],
                      }),
                    ],
                  }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({
                    columnSpan: 2,
                    width: { size: 10000, type: WidthType.DXA },
                    borders: { top: border, bottom: border, left: border, right: border },
                    margins: { top: 90, bottom: 120, left: 200, right: 200 },
                    children: detailContent,
                  }),
                ],
              }),
            ],
          }),
        );
      });

      const licensedPhotos = photoIds.map(id => itemById[id]).filter(item => item?.id.startsWith("ne-") && item.imageCredit);
      if (licensedPhotos.length) {
        children.push(new Paragraph({ spacing: { before: 120 }, children: [new TextRun({ text: toWordText("图片署名与许可"), bold: true, size: 16 })] }));
        licensedPhotos.forEach(item => children.push(new Paragraph({ children: [new TextRun({ text: item.name + "：" + item.imageCredit + "；" + item.imageLicenseSource + "；https://creativecommons.org/licenses/by-sa/4.0/", size: 14, color: "756E67" })] })));
      }
      children.push(
        tableSeparator(),
        buildFeeTable("费用包含", feeIncluded),
        tableSeparator(),
        buildFeeTable("费用不含", feeExcluded),
      );

      const doc = new Document({
        styles: {
          default: {
            document: {
              run: { font: "Microsoft YaHei", size: 22, color: "37322E" },
              paragraph: { spacing: { line: 340, after: 100 } },
            },
          },
        },
        sections: [
          {
            properties: { page: { margin: { top: 900, right: 900, bottom: 900, left: 900 } } },
            children,
          },
        ],
      });
      const blob = await Packer.toBlob(doc);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
        anchor.download = `${toWordText(tripName.trim()).replace(/[\\/:*?"<>|]/g, "-")}.docx`;
      anchor.click();
      URL.revokeObjectURL(url);
      setMessage("Word文档已生成");
      await submitCustomReviews();
      await submitPhotoReviews();
    } catch {
      setMessage("文档生成失败，请重试");
    } finally {
      setExporting(false);
    }
  };

  const openQuote = () => {
    if (!validate()) return;
    const items = days.flatMap((day) =>
      day.items.map((id) => ({
        id,
        name: itemById[id]?.name || id,
        kind: itemById[id]?.kind || "景点",
        province: itemById[id]?.province || "",
        city: itemById[id]?.city || "",
        day: day.id,
      })),
    );
    const lodgings = days
      .filter((day) => day.lodging && day.lodging !== NO_LODGING_LABEL)
      .map((day) => ({ name: day.lodging, day: day.id }));
    localStorage.setItem("ai-xiaoyao-quote-draft", JSON.stringify({ tripName: tripName.trim(), region: selectedRegion, items, lodgings, details: Object.fromEntries(days.map(d => [d.id, { meals: d.meals, lodging: d.lodging }])) }));
    window.location.href = "/baojia";
  };

  return (
    <main className="trip-builder">
      <header className="topbar">
        <Image
          className="brand-mark"
          src="/images/branding/ai-xiaoyao-mark.png"
          alt="爱逍遥"
          width={44}
          height={44}
          priority
        />
        <div>
          <strong>爱逍遥行程生成器</strong>
          <span>简单选择，快速成稿</span>
        </div>
        <div className="topbar-end">
          <div className="library-count">项目资料库 · {visibleLibrary.length} 项{dataSource === "local" ? "（本地）" : ""}</div>
          <Link href="/baojia" className="admin-entry">报价工具</Link>
          <Link href="/admin" className="admin-entry" aria-label="管理后台">
            <svg className="admin-entry-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M12 3.5 5.5 6.2v5.1c0 4.1 2.7 7.8 6.5 9.2 3.8-1.4 6.5-5.1 6.5-9.2V6.2L12 3.5Z"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M9.2 12.1 11 13.9l3.8-3.8"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <span className="admin-entry-label-full">管理后台</span>
            <ReviewDot />
            <span className="admin-entry-label-short">后台</span>
          </Link>
        </div>
      </header>

      <section className="setup-card" aria-label="行程基本信息">
        <label className={!tripName.trim() && message ? "field-error" : ""}>
          <span>行程名称</span>
          <input value={tripName} onChange={(event) => setTripName(event.target.value)} placeholder="例如：西安华山3日游" />
        </label>
        <label>
          <span>行程天数</span>
          <select value={days.length} onChange={(event) => setDayCount(Number(event.target.value))}>
            {Array.from({ length: MAX_ITINERARY_DAYS }, (_, index) => index + 1).map((count) => (
              <option key={count} value={count}>{count} 天</option>
            ))}
          </select>
        </label>
        <div className="region-picker" aria-label="出行区域筛选">
          <span>出行区域</span>
          <div className="region-options">
            {TRAVEL_REGIONS.map((region) => (
              <button
                type="button"
                key={region.id}
                className={selectedRegion === region.id ? "is-selected" : ""}
                onClick={() => setSelectedRegion(region.id)}
                aria-label={`${region.id}：${region.provinces}`}
              >
                {region.id}
                <span className="region-info" aria-hidden="true">ⓘ</span>
                <span className="region-tooltip">
                  <strong>{region.id}</strong>
                  <span>{region.provinces}</span>
                </span>
              </button>
            ))}
          </div>
          <small>景区与住宿按区域筛选，接送等服务始终可选</small>
        </div>
        <button
          type="button"
          className="sample-button"
          onClick={() => {
            setTripName("西安华山3日游");
            setSelectedRegion(DEFAULT_TRAVEL_REGION);
            setDays(initialDays);
            setMessage("");
          }}
        >
          恢复示例
        </button>
      </section>

      <section className="days-section">
        <div className="section-heading">
          <div>
            <span>每日安排</span>
            <h2>按天添加项目</h2>
          </div>
          <p>输入关键词后，请点击联想结果确认</p>
        </div>

        <div className="timeline">
          {days.map((day) => {
            const suggestions = suggestionsFor(day);
            const invalid = day.touched && (day.query.trim().length > 0 || day.items.length === 0);
            return (
              <article className="day-card" key={day.id}>
                <div className="day-index">
                  <span>DAY</span>
                  <strong>{String(day.id).padStart(2, "0")}</strong>
                </div>
                <div className="day-content">
                  <div className="route-preview">
                    {day.items.length
                      ? day.items.map((id) => routeName(itemById[id])).join("  →  ")
                      : "这一天还没有添加安排"}
                  </div>

                  <div className={`search-box ${invalid ? "field-error" : ""}`}>
                    <div className="selected-items">
                      {day.items.map((id, index) => (
                        <span
                          className="item-chip"
                          key={`${id}-${index}`}
                          draggable
                          onDragStart={() => { dragRef.current = { dayId: day.id, itemId: id }; }}
                          onDragOver={(event) => event.preventDefault()}
                          onDrop={() => dropItem(day, id)}
                          title="拖动可调整顺序"
                        >
                          <i aria-hidden="true">⋮⋮</i>
                          {itemById[id]?.name || id}
                          <button type="button" aria-label={`删除${itemById[id]?.name || id}`} onClick={() => removeItem(day, id)}>×</button>
                        </span>
                      ))}
                    </div>
                    <input
                      aria-label={`Day${day.id}项目关键词`}
                      value={day.query}
                      onChange={(event) => updateDay(day.id, { query: event.target.value, touched: false })}
                      onBlur={() => {
                        if (day.query.trim() || day.items.length === 0) updateDay(day.id, { touched: true });
                      }}
                      placeholder="输入关键词，或填写自定义项目名称"
                    />
                    <button className="custom-project-add" type="button" disabled={!day.query.trim()} onMouseDown={(event) => event.preventDefault()} onClick={() => addCustomItem(day)}>＋自定义项目</button>
                    {day.query.trim() && (
                      <div className="suggestions" role="listbox">
                        {suggestions.length ? suggestions.map((item) => (
                          <button
                            type="button"
                            key={item.id}
                            onMouseDown={(event) => event.preventDefault()}
                            onClick={() => addItem(day, item.id)}
                          >
                            <span>
                              {item.name}
                            </span>
                            {item.duration && <em>{item.duration}</em>}
                          </button>
                        )) : <p>没有找到匹配项目</p>}
                      </div>
                    )}
                  </div>
                  {invalid && <p className="error-note">请从联想结果中选择，或点击“＋自定义项目”</p>}

                  <div className="project-description-editors">
                    {day.items.map((id, index) => {
                      const item = itemById[id];
                      if (!item) return null;
                      const custom = isCustomProject(item);
                      const modified = day.descriptions?.[id] !== undefined;
                      return <details key={`${id}-${index}`} className="project-description-editor" open={custom || undefined}>
                        <summary>{item.name} · {custom ? "填写项目描述" : "编辑本次描述"}</summary>
                        <textarea
                          aria-label={`Day${day.id} ${item.name}项目描述`}
                          rows={3}
                          value={day.descriptions?.[id] ?? item.description}
                          placeholder="填写项目介绍，生成 Word 时会放在该项目名称后；不填则只显示名称。"
                          onChange={(event) => updateDay(day.id, { descriptions: { ...day.descriptions, [id]: event.target.value } })}
                        />
                        {custom && <small>生成文档时，名称和已填写的描述会提交管理员审核；未审核前不进入公共景区库。</small>}
                        {modified && !custom && <button type="button" onClick={() => {
                          const descriptions = { ...day.descriptions };
                          delete descriptions[id];
                          updateDay(day.id, { descriptions });
                        }}>恢复景区原文</button>}
                      </details>;
                    })}
                  </div>

                  <div className="day-options">
                    <fieldset>
                      <legend>当天含餐</legend>
                      <div className="meal-options">
                        {["早餐", "中餐", "晚餐"].map((meal) => (
                          <label key={meal}>
                            <input type="checkbox" checked={day.meals.includes(meal)} onChange={() => toggleMeal(day, meal)} />
                            <span>{meal}</span>
                          </label>
                        ))}
                      </div>
                    </fieldset>
                    <div className="lodging-select">
                      <span>当天住宿</span>
                      <div className="lodging-input-wrap">
                        <LodgingSearch
                          className="lodging-input"
                          value={day.lodging}
                          options={visibleLodging}
                          onChange={(lodging) => updateDay(day.id, { lodging })}
                          placeholder="输入城市或酒店关键词"
                        />
                        {day.lodging && day.lodging !== NO_LODGING_LABEL ? (
                          <button type="button" className="lodging-copy" onClick={() => copyLodging(day)}>复制</button>
                        ) : null}
                        <button
                          type="button"
                          className="lodging-clear"
                          aria-label="清除当天住宿"
                          onClick={() => updateDay(day.id, { lodging: NO_LODGING_LABEL })}
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="photo-picker">
                    <div className="photo-picker-title">
                      <strong>行程图片</strong>
                      <span>最多选择3张，统一放在当天文字最后</span>
                    </div>
                    <small>上传照片请确认拥有使用授权；照片生成文档时提交后台审核。</small>
                    <div className="photo-options">
                      {day.items.length ? (
                        day.items
                          .map((id) => {
                            const item = itemById[id];
                            const ready = Boolean(item.image) && !brokenImages[item.id];
                            return (
                              <label key={id} className={`${ready ? "photo-card" : "photo-pending"}`} onClick={event=>{if(!ready){event.preventDefault();pickImage(id);}}}>
                                {ready && item.image ? (
                                  <span className="photo-card-media">
                                    <Image
                                      src={item.image}
                                      alt={item.name}
                                      fill
                                      unoptimized
                                      sizes="(max-width: 720px) 50vw, 180px"
                                      className="object-cover"
                                      loading={PRIORITY_ATTRACTION_IMAGES.has(item.id) ? "eager" : "lazy"}
                                      priority={PRIORITY_ATTRACTION_IMAGES.has(item.id)}
                                      onError={() => setBrokenImages((current) => ({ ...current, [item.id]: true }))}
                                    />
                                  </span>
                                ) : null}
                                <span className="photo-card-meta">
                                  <input
                                    type="checkbox"
                                    checked={day.photoItems.includes(id)}
                                    disabled={!ready || (!day.photoItems.includes(id) && day.photoItems.length >= 3)}
                                    onChange={() => togglePhoto(day, id)}
                                  />
                                  <span>{item.name}</span>
                                  {!ready && <small>图片待补</small>}
                                  <button className="photo-upload-button" type="button" onClick={event=>{event.preventDefault();event.stopPropagation();pickImage(id);}}>{localPhotos[id] ? "更换" : "上传图片"}</button>
                                  {localPhotos[id] && <button className="photo-upload-button" type="button" onClick={event=>{event.preventDefault();event.stopPropagation();undoImage(id);}}>撤销</button>}
                                </span>
                              </label>
                            );
                          })
                      ) : (
                        <p>当天没有需要配图的项目</p>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="fee-section" aria-label="费用说明">
        <label className="fee-box">
          <span>费用包含</span>
          <textarea
            value={feeIncluded}
            onChange={(event) => setFeeIncluded(event.target.value)}
            placeholder="请输入交通、住宿、门票、用餐、导游等包含项目，每行一项"
            rows={5}
          />
        </label>
        <label className="fee-box">
          <span>费用不含</span>
          <textarea
            value={feeExcluded}
            onChange={(event) => setFeeExcluded(event.target.value)}
            placeholder="请输入单房差、个人消费、自费项目等不包含项目，每行一项"
            rows={5}
          />
        </label>
      </section>

      <footer className="action-bar">
        <input ref={photoInput} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={event=>{void chooseImage(event.target.files?.[0]);event.target.value="";}} />
        <div>
          <strong>{tripName || "未命名行程"}</strong>
          <span>{days.length} 天 · 共 {days.reduce((sum, day) => sum + day.items.length, 0)} 个项目</span>
        </div>
        {message && <p className={message.includes("已生成") ? "success-message" : "status-message"}>{message}</p>}
        {reviewRetry && <button type="button" disabled={submittingReview} onClick={submitCustomReviews}>{submittingReview ? "正在提交…" : "重试提交景区审核"}</button>}
        {imageRetry && <button type="button" disabled={imageSubmitting} onClick={submitPhotoReviews}>{imageSubmitting ? "正在提交…" : "重试提交图片审核"}</button>}
        <label className="word-script-select">
          <span>输出文字</span>
          <select value={wordScript} onChange={(event) => setWordScript(event.target.value as typeof wordScript)}>
            <option value="simplified">简体中文</option>
            <option value="hongkongTraditional">繁體（香港）</option>
          </select>
        </label>
        <button type="button" className="quote-action-button" onClick={openQuote}>生成报价</button>
        <button type="button" onClick={exportDocx} disabled={exporting}>
          {exporting ? "正在生成…" : "生成 Word 文档"}
        </button>
      </footer>
    </main>
  );
}
