import Image from "next/image";
import Link from "next/link";
import { IconArrowRight } from "@/components/ui/Icons";
import type { ProductCardContent } from "@/lib/product-card-content";
import styles from "@/components/home/HomeShowcase.module.css";

export function ProductShowcaseCard({ item, isZh, compact = false, position = "center", pdfHref }: {
  item: ProductCardContent; isZh: boolean; compact?: boolean; position?: string; pdfHref?: string;
}) {
  return <article data-journey-card={item.id} className={`${styles.card} ${styles.journey} ${compact ? styles.journeyTile : ""} flex min-w-0 flex-col rounded-[22px]`}>
    <Link href={item.href} className="flex flex-1 flex-col rounded-[22px] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#087d70]">
      <div data-journey-cover className="relative aspect-[16/10] overflow-hidden rounded-t-[21px] bg-[#eeeee8]">
        <Image src={item.image} alt="" fill sizes={compact ? "(max-width: 340px) calc(100vw - 40px), 288px" : "(min-width: 1024px) 390px, (min-width: 640px) 47vw, 90vw"} style={{ objectPosition: position }} className={`${styles.photo} object-cover`} />
      </div>
      <div className="flex flex-1 flex-col gap-2.5 p-4">
        <div className="flex flex-wrap gap-1.5 text-xs leading-snug">
          <span className="rounded-full bg-[#edf5f3] px-2.5 py-1 text-[#275b53]">{item.duration}</span>
          <span className="rounded-full bg-[#f1eee6] px-2.5 py-1 text-[#584c33]">{item.category}</span>
        </div>
        <h3 className={`${styles.title} text-xl font-medium leading-snug sm:text-[1.375rem]`}>{item.title}</h3>
        <p className="break-words text-sm leading-relaxed text-[#52656c]">{item.description}</p>
        {item.highlights.length > 0 && <div className="rounded-xl border border-[#d2e1e2] bg-[#f2f7f5] px-3 py-2.5 text-sm">
          <p className="font-medium text-[#183c43]">{isZh ? "旅程亮点" : "Journey Highlights"}</p>
          <ul className="mt-1.5 grid gap-1.5 text-[#40575d]">
            {item.highlights.map(highlight => <li key={highlight} className="flex gap-2"><span aria-hidden className="text-[#087d70]">✓</span><span>{highlight}</span></li>)}
          </ul>
        </div>}
        {item.tags.length > 0 && <div className="flex flex-wrap gap-1.5">{item.tags.map(tag => <span key={tag} className="rounded-full bg-[#edf5f3] px-2.5 py-1 text-xs text-[#275b53]">{tag}</span>)}</div>}
        <span className={`${styles.action} mt-auto flex items-center justify-between gap-2 border-t pt-2.5 text-sm font-medium`}>
          {isZh ? "查看完整线路" : "View full journey"}
          <span aria-hidden="true" className={`${styles.arrow} inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full`}><IconArrowRight className="h-4 w-4" /></span>
        </span>
      </div>
    </Link>
    {pdfHref && <a href={pdfHref} target="_blank" rel="noopener noreferrer" className="mx-4 mb-3 w-fit text-xs text-[#087d70] underline underline-offset-2">{isZh ? "查看 PDF" : "View PDF"}</a>}
  </article>;
}
