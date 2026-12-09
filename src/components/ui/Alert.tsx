import type { ReactNode } from "react";
import { AlertCircle, CheckCircle2, Info, TriangleAlert } from "lucide-react";
import { cn } from "@/lib/cn";

export type AlertTone = "info" | "success" | "warning" | "error";

const alertStyles: Record<AlertTone, string> = {
  info: "bg-[var(--color-status-info-bg)] text-[var(--color-status-info-fg)] border-[var(--color-status-info-border)]",
  success:
    "bg-[var(--color-status-success-bg)] text-[var(--color-status-success-fg)] border-[var(--color-status-success-border)]",
  warning:
    "bg-[var(--color-status-warning-bg)] text-[var(--color-status-warning-fg)] border-[var(--color-status-warning-border)]",
  error:
    "bg-[var(--color-status-error-bg)] text-[var(--color-status-error-fg)] border-[var(--color-status-error-border)]",
};

const alertIcons: Record<AlertTone, typeof Info> = {
  info: Info,
  success: CheckCircle2,
  warning: TriangleAlert,
  error: AlertCircle,
};

export interface AlertProps {
  tone?: AlertTone;
  title?: string;
  children: ReactNode;
  role?: "status" | "alert";
  className?: string;
}

export function Alert({
  tone = "info",
  title,
  children,
  role,
  className,
}: AlertProps) {
  const Icon = alertIcons[tone];
  const resolvedRole = role ?? (tone === "error" ? "alert" : "status");

  return (
    <div
      role={resolvedRole}
      className={cn(
        "flex items-start gap-3 rounded-[var(--radius-md)] border p-4 text-sm leading-relaxed",
        alertStyles[tone],
        className,
      )}
    >
      <Icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="min-w-0 flex-1 space-y-1">
        {title ? <p className="font-semibold">{title}</p> : null}
        <div>{children}</div>
      </div>
    </div>
  );
}
