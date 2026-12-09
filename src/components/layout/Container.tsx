import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface ContainerProps {
  children: ReactNode;
  variant?: "wide" | "reading";
  className?: string;
}

export function Container({
  children,
  variant = "wide",
  className,
}: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full px-[var(--gutter-inline)]",
        variant === "wide"
          ? "max-w-[var(--container-max)]"
          : "max-w-[var(--container-reading)]",
        className,
      )}
    >
      {children}
    </div>
  );
}
