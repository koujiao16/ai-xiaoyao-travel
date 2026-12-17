export type Credit = { author?: string; credit: string; sourcePage: string; license: string; licenseUrl: string; modification: string; modificationEn?: string };

export function PhotoCredit({ photo, isZh, detailed = false }: { photo: Credit; isZh: boolean; detailed?: boolean }) {
  return <div className="text-xs leading-relaxed text-[#52656c]">
    <a href={photo.sourcePage} className="underline underline-offset-2" target="_blank" rel="noreferrer">{photo.author ? `${photo.author} / Wikimedia Commons` : photo.credit}</a>
    <span aria-hidden="true"> · </span>
    <a href={photo.licenseUrl} className="underline underline-offset-2" target="_blank" rel="noreferrer">{photo.license}</a>
    {detailed && <p className="mt-1">{isZh ? photo.modification : photo.modificationEn ?? "Source image cropped and converted to WebP. See the original for licensing details."}</p>}
  </div>;
}
