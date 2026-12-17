import Image from "next/image";
import { cn } from "@/lib/cn";

export function DestinationImagePlaceholder({
  label,
  className,
  variant = "horizontal",
}: {
  label: string;
  className?: string;
  variant?: "horizontal" | "vertical";
}) {
  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl2 border border-[#dfe4dc] bg-[#edf1e9]",
        variant === "vertical" && "bg-[#edf1e9]",
        className
      )}
      aria-hidden
    >
      <div className="absolute inset-0 bg-transparent" />
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <span className="rounded-full border border-[#dfe4dc] bg-white px-3 py-1 text-[10px] font-medium tracking-[0.14em] uppercase text-[#626b63]">
          {label}
        </span>
      </div>
    </div>
  );
}

export function DestinationMedia({
  src,
  alt,
  available,
  placeholderLabel,
  aspectClassName,
  imageClassName,
}: {
  src: string;
  alt: string;
  available: boolean;
  placeholderLabel: string;
  aspectClassName: string;
  imageClassName?: string;
}) {
  return (
    <div className={cn("relative w-full overflow-hidden rounded-xl2", aspectClassName)}>
      {available ? (
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized
          className={cn("object-cover", imageClassName)}
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
        />
      ) : (
        <DestinationImagePlaceholder
          label={placeholderLabel}
          className="absolute inset-0 h-full w-full"
          variant={aspectClassName.includes("4/5") ? "vertical" : "horizontal"}
        />
      )}
    </div>
  );
}
