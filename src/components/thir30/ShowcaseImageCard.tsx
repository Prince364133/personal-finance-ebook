import React from "react";
import Image from "next/image";
import type { ShowcaseImageMeta } from "@/data/thir30-site";
import { cn } from "@/lib/cn";

export interface ShowcaseImageCardProps {
  image: ShowcaseImageMeta;
  tone?: "light" | "dark";
  priority?: boolean;
  showCaption?: boolean;
  className?: string;
}

/** Editorial showcase container preserving exact aspect ratio for promotional workbook visuals. */
export function ShowcaseImageCard({
  image,
  tone = "light",
  priority = false,
  showCaption = true,
  className,
}: ShowcaseImageCardProps) {
  const isDark = tone === "dark";

  return (
    <figure
      className={cn(
        "overflow-hidden rounded-[var(--radius-xl)] border shadow-[var(--shadow-card-hover)]",
        isDark
          ? "border-[#FDE2B8]/30 bg-[#2B0609]/80 text-[#FDE2B8]"
          : "border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] text-[var(--color-ink-secondary)]",
        className,
      )}
    >
      <div className="relative overflow-hidden">
        <Image
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          unoptimized
          priority={priority}
          sizes="(max-width: 768px) 92vw, (max-width: 1200px) 46vw, 520px"
          className="h-auto w-full object-cover"
        />
        {image.badge ? (
          <span
            className={cn(
              "font-mono pointer-events-none absolute top-3 left-3 rounded-[var(--radius-sm)] px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider shadow-sm backdrop-blur-sm",
              isDark
                ? "border border-[#FDE2B8]/35 bg-[#2B0609]/85 text-[#FDE2B8]"
                : "border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)]/92 text-[var(--color-brand-primary)]",
            )}
          >
            {image.badge}
          </span>
        ) : null}
      </div>

      {showCaption ? (
        <figcaption
          className={cn(
            "px-4 py-3 text-center text-xs leading-relaxed",
            isDark
              ? "border-t border-[#FDE2B8]/20 text-[#FDE2B8]/90"
              : "border-t border-[var(--color-border-subtle)] text-[var(--color-ink-secondary)]",
          )}
        >
          {image.caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
