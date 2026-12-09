import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/cn";

export interface AccordionItemData {
  id: string;
  question: string;
  answer: string;
  meta?: string;
}

export interface AccordionProps {
  items: readonly AccordionItemData[];
  groupName?: string;
  defaultOpenFirst?: boolean;
  className?: string;
}

/**
 * Native <details>/<summary> disclosure accordion (accessible keyboard & Find-in-Page safe).
 * Follows modern-web-guidance: never nests heading elements inside <summary>.
 */
export function Accordion({
  items,
  groupName,
  defaultOpenFirst = false,
  className,
}: AccordionProps) {
  return (
    <div
      className={cn(
        "divide-y divide-[var(--color-border-subtle)] rounded-[var(--radius-lg)] border border-[var(--color-border-subtle)] bg-[var(--color-surface-card)] shadow-[var(--shadow-card)]",
        className,
      )}
    >
      {items.map((item, idx) => (
        <details
          key={item.id}
          name={groupName}
          open={defaultOpenFirst && idx === 0}
          className="group"
        >
          <summary className="flex min-h-[52px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left font-sans text-base font-semibold text-[var(--color-ink-primary)] transition-[background-color] duration-150 hover:bg-[var(--color-bg-canvas)]/60 sm:px-6 [&::-webkit-details-marker]:hidden">
            <span>{item.question}</span>
            <ChevronDown
              aria-hidden="true"
              className="h-5 w-5 shrink-0 text-[var(--color-brand-primary)] transition-transform duration-200 group-open:rotate-180"
            />
          </summary>
          <div className="px-5 pb-5 pt-1 text-[var(--color-ink-secondary)] sm:px-6">
            <p className="max-w-[65ch] text-sm leading-relaxed sm:text-base">
              {item.answer}
            </p>
            {item.meta ? (
              <p className="mt-2 text-xs font-medium text-[var(--color-accent-gold-ink)]">
                {item.meta}
              </p>
            ) : null}
          </div>
        </details>
      ))}
    </div>
  );
}
