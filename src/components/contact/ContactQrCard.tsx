"use client";

import Image from "next/image";
import { useState } from "react";
import { QrLightbox } from "@/components/contact/QrLightbox";
import { cn } from "@/lib/cn";

export function ContactQrCard({
  id,
  label,
  imageSrc,
  imageAlt,
  idLine,
  tapToEnlarge = "Tap to enlarge",
  className,
}: {
  id?: string;
  label: string;
  imageSrc: string;
  imageAlt: string;
  idLine?: string;
  tapToEnlarge?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div
        id={id}
        className={cn(
          "scroll-mt-24 rounded-xl2 border border-[var(--marketing-border)] bg-white p-5 shadow-[var(--marketing-shadow)]",
          className
        )}
      >
        <div className="text-sm font-semibold text-[color:var(--marketing-muted)]">{label}</div>
        {idLine ? (
          <p className="mt-1 text-sm text-[color:var(--marketing-muted)]">{idLine}</p>
        ) : null}
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group mt-4 flex w-full flex-col items-center rounded-lg border border-[var(--marketing-border)] bg-ivory-50/80 p-4 transition hover:border-gold-400/40 hover:bg-ivory-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400/50"
          aria-label={`Enlarge ${label}`}
        >
          <span className="relative block aspect-square w-full max-w-[200px] sm:max-w-[220px]">
            <Image
              src={imageSrc}
              alt={imageAlt}
              fill
              unoptimized
              className="object-contain"
              sizes="220px"
            />
          </span>
          <span className="mt-3 text-xs text-[color:var(--marketing-muted)] transition group-hover:text-[color:var(--marketing-muted)]">
            {tapToEnlarge}
          </span>
        </button>
      </div>
      <QrLightbox
        open={open}
        onClose={() => setOpen(false)}
        src={imageSrc}
        alt={imageAlt}
        label={label}
      />
    </>
  );
}
