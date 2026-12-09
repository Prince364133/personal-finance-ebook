import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone =
  | "brand"
  | "gold"
  | "success"
  | "warning"
  | "error"
  | "neutral";

const toneStyles: Record<BadgeTone, string> = {
  brand:
    "bg-[var(--color-surface-brand-tint)] text-[var(--color-brand-primary)] border-[var(--color-brand-secondary)]/30",
  gold:
    "bg-[var(--color-surface-gold-tint)] text-[var(--color-accent-gold-ink)] border-[var(--color-accent-gold)]/40",
  success:
    "bg-[var(--color-status-success-bg)] text-[var(--color-status-success-fg)] border-[var(--color-status-success-border)]",
  warning:
    "bg-[var(--color-status-warning-bg)] text-[var(--color-status-warning-fg)] border-[var(--color-status-warning-border)]",
  error:
    "bg-[var(--color-status-error-bg)] text-[var(--color-status-error-fg)] border-[var(--color-status-error-border)]",
  neutral:
    "bg-[var(--color-bg-subtle)] text-[var(--color-ink-primary)] border-[var(--color-border-subtle)]",
};

export interface BadgeProps {
  tone?: BadgeTone;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Badge({
  tone = "neutral",
  icon,
  children,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "status-badge inline-flex items-center gap-1.5 rounded-[var(--radius-sm)] border px-2.5 py-1 text-xs font-semibold leading-tight tracking-wide",
        toneStyles[tone],
        className,
      )}
    >
      {icon ? (
        <span aria-hidden="true" className="inline-flex shrink-0 items-center">
          {icon}
        </span>
      ) : null}
      <span>{children}</span>
    </span>
  );
}
