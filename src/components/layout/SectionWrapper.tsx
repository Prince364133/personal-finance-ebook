import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type SectionSurface = "canvas" | "subtle" | "card" | "forest";

const surfaceStyles: Record<SectionSurface, string> = {
  canvas: "bg-[var(--color-bg-canvas)] text-[var(--color-ink-primary)]",
  subtle: "bg-[var(--color-bg-subtle)] text-[var(--color-ink-primary)]",
  card: "bg-[var(--color-surface-card)] text-[var(--color-ink-primary)]",
  forest: "bg-[var(--color-brand-primary)] text-[var(--color-ink-inverse-warm)]",
};

export interface SectionWrapperProps {
  id?: string;
  surface?: SectionSurface;
  spacing?: "compact" | "default" | "spacious";
  ariaLabelledBy?: string;
  children: ReactNode;
  className?: string;
}

const spacingStyles = {
  compact: "py-8 sm:py-12",
  default: "py-10 sm:py-16",
  spacious: "pt-5 pb-12 sm:pt-8 sm:pb-16 lg:pt-10 lg:pb-20",
};

export function SectionWrapper({
  id,
  surface = "canvas",
  spacing = "default",
  ariaLabelledBy,
  children,
  className,
}: SectionWrapperProps) {
  return (
    <section
      id={id}
      aria-labelledby={ariaLabelledBy}
      className={cn(
        "overflow-x-clip",
        surfaceStyles[surface],
        spacingStyles[spacing],
        className,
      )}
    >
      {children}
    </section>
  );
}
