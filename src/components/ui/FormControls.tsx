import type { ComponentPropsWithRef } from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/cn";

interface FieldSharedProps {
  id: string;
  label: string;
  hint?: string;
  error?: string;
  required?: boolean;
}

const controlBaseClasses =
  "w-full min-h-[48px] rounded-[var(--radius-md)] border border-[var(--color-border-control)] bg-[var(--color-surface-card)] px-3.5 py-2.5 text-base text-[var(--color-ink-primary)] placeholder:text-[var(--color-ink-secondary)]/80 transition-[border-color,background-color] duration-150 hover:border-[var(--color-ink-primary)] [@media(pointer:coarse)]:min-h-[52px]";

function buildDescribedBy(
  id: string,
  hint?: string,
  error?: string,
): string | undefined {
  const ids: string[] = [];
  if (hint) ids.push(`${id}-hint`);
  if (error) ids.push(`${id}-error`);
  return ids.length > 0 ? ids.join(" ") : undefined;
}

export interface InputProps
  extends Omit<ComponentPropsWithRef<"input">, "id">,
    FieldSharedProps {}

export function Input({
  id,
  label,
  hint,
  error,
  required,
  className,
  ...rest
}: InputProps) {
  const hasError = Boolean(error);

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-sm font-semibold text-[var(--color-ink-primary)]"
      >
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-1 text-[var(--color-status-error-fg)]">
            *
          </span>
        ) : null}
      </label>

      {hint ? (
        <span id={`${id}-hint`} className="text-xs text-[var(--color-ink-secondary)]">
          {hint}
        </span>
      ) : null}

      <input
        id={id}
        required={required}
        aria-invalid={hasError ? "true" : "false"}
        aria-describedby={buildDescribedBy(id, hint, error)}
        className={cn(
          controlBaseClasses,
          hasError &&
            "border-[var(--color-status-error-fg)] bg-[var(--color-status-error-bg)]",
          className,
        )}
        {...rest}
      />

      {hasError ? (
        <p
          id={`${id}-error`}
          className="flex items-start gap-1.5 text-xs font-medium text-[var(--color-status-error-fg)]"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

export interface SelectOption {
  value: string;
  label: string;
}

export interface SelectProps
  extends Omit<ComponentPropsWithRef<"select">, "id">,
    FieldSharedProps {
  options: readonly SelectOption[];
  placeholderOption?: string;
}

export function Select({
  id,
  label,
  hint,
  error,
  required,
  options,
  placeholderOption,
  className,
  ...rest
}: SelectProps) {
  const hasError = Boolean(error);

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-sm font-semibold text-[var(--color-ink-primary)]"
      >
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-1 text-[var(--color-status-error-fg)]">
            *
          </span>
        ) : null}
      </label>

      {hint ? (
        <span id={`${id}-hint`} className="text-xs text-[var(--color-ink-secondary)]">
          {hint}
        </span>
      ) : null}

      <select
        id={id}
        required={required}
        aria-invalid={hasError ? "true" : "false"}
        aria-describedby={buildDescribedBy(id, hint, error)}
        className={cn(
          controlBaseClasses,
          "cursor-pointer",
          hasError &&
            "border-[var(--color-status-error-fg)] bg-[var(--color-status-error-bg)]",
          className,
        )}
        {...rest}
      >
        {placeholderOption ? <option value="">{placeholderOption}</option> : null}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>

      {hasError ? (
        <p
          id={`${id}-error`}
          className="flex items-start gap-1.5 text-xs font-medium text-[var(--color-status-error-fg)]"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}

export interface TextareaProps
  extends Omit<ComponentPropsWithRef<"textarea">, "id">,
    FieldSharedProps {}

export function Textarea({
  id,
  label,
  hint,
  error,
  required,
  rows = 5,
  className,
  ...rest
}: TextareaProps) {
  const hasError = Boolean(error);

  return (
    <div className="flex flex-col gap-1.5">
      <label
        htmlFor={id}
        className="text-sm font-semibold text-[var(--color-ink-primary)]"
      >
        {label}
        {required ? (
          <span aria-hidden="true" className="ml-1 text-[var(--color-status-error-fg)]">
            *
          </span>
        ) : null}
      </label>

      {hint ? (
        <span id={`${id}-hint`} className="text-xs text-[var(--color-ink-secondary)]">
          {hint}
        </span>
      ) : null}

      <textarea
        id={id}
        rows={rows}
        required={required}
        aria-invalid={hasError ? "true" : "false"}
        aria-describedby={buildDescribedBy(id, hint, error)}
        className={cn(
          controlBaseClasses,
          "min-h-[120px] resize-y leading-relaxed",
          hasError &&
            "border-[var(--color-status-error-fg)] bg-[var(--color-status-error-bg)]",
          className,
        )}
        {...rest}
      />

      {hasError ? (
        <p
          id={`${id}-error`}
          className="flex items-start gap-1.5 text-xs font-medium text-[var(--color-status-error-fg)]"
        >
          <AlertCircle aria-hidden="true" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}
    </div>
  );
}
