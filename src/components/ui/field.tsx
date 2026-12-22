"use client";

import { useId, type ComponentProps, type ReactNode } from "react";
import { cn } from "@/lib/utils";

const control =
  "w-full rounded-md border border-control bg-surface px-3 text-base text-ink placeholder:text-muted sm:text-sm " +
  "aria-invalid:border-danger disabled:cursor-not-allowed disabled:opacity-60";

interface FieldProps {
  label: string;
  error?: string;
  hint?: ReactNode;
  hideLabel?: boolean;
}

function Shell({ id, label, error, hint, hideLabel, children }: FieldProps & { id: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className={cn("text-sm font-medium", hideLabel && "sr-only")}>
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-note`} role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-note`} className="text-sm text-muted">
            {hint}
          </p>
        )
      )}
    </div>
  );
}

function useControl({ error, hint }: FieldProps) {
  const id = useId();
  return { id, "aria-invalid": error ? true : undefined, "aria-describedby": error || hint ? `${id}-note` : undefined };
}

export function TextField({ label, error, hint, hideLabel, className, ...props }: FieldProps & ComponentProps<"input">) {
  const field = { label, error, hint, hideLabel };
  const aria = useControl(field);
  return (
    <Shell id={aria.id} {...field}>
      <input {...aria} className={cn(control, "h-11", className)} {...props} />
    </Shell>
  );
}

export function TextAreaField({
  label,
  error,
  hint,
  hideLabel,
  className,
  ...props
}: FieldProps & ComponentProps<"textarea">) {
  const field = { label, error, hint, hideLabel };
  const aria = useControl(field);
  return (
    <Shell id={aria.id} {...field}>
      <textarea {...aria} rows={4} className={cn(control, "py-2.5", className)} {...props} />
    </Shell>
  );
}

export function SelectField({
  label,
  error,
  hint,
  hideLabel,
  className,
  children,
  ...props
}: FieldProps & ComponentProps<"select">) {
  const field = { label, error, hint, hideLabel };
  const aria = useControl(field);
  return (
    <Shell id={aria.id} {...field}>
      <select {...aria} className={cn(control, "h-11", className)} {...props}>
        {children}
      </select>
    </Shell>
  );
}
