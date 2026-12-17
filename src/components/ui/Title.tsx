import { cn } from "@/lib/cn";

export function Title({
  icon,
  eyebrow,
  title,
  description,
  invert,
  className,
  as: Heading = "h2",
}: {
  icon?: React.ReactNode;
  eyebrow?: string;
  title: string;
  description?: string;
  invert?: boolean;
  className?: string;
  as?: "h1" | "h2";
}) {
  return (
    <div className={cn("public-title-block max-w-2xl", className)}>
      {eyebrow ? (
        <p
          className={cn(
            "text-xs font-medium tracking-[0.22em] uppercase",
            invert ? "text-gold-300/90" : "text-navy-900/60"
          )}
        >
          {eyebrow}
        </p>
      ) : null}
      <Heading
        className={cn(
          "mt-3 flex items-center gap-3 font-[family-name:var(--font-display)] text-3xl tracking-tightish sm:text-4xl",
          invert ? "text-white" : "text-[#0f172a]"
        )}
      >
        {icon}{title}
      </Heading>
      {description ? (
        <p
          className={cn(
            "mt-4 text-base leading-relaxed",
            invert ? "text-white/[0.68]" : "text-[rgba(15,23,42,0.68)]"
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}

