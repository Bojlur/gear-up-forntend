"use client";

import { Minus, Plus } from "lucide-react";

const step = "grid size-11 place-items-center rounded-md hover:bg-sunken disabled:cursor-not-allowed disabled:opacity-35";

export function QuantityStepper({
  value,
  max,
  onChange,
  label = "Quantity",
}: {
  value: number;
  max: number;
  onChange: (value: number) => void;
  label?: string;
}) {
  return (
    <div role="group" aria-label={label} className="inline-flex items-center rounded-md border border-control bg-surface">
      <button type="button" aria-label="One fewer" disabled={value <= 1} onClick={() => onChange(value - 1)} className={step}>
        <Minus aria-hidden className="size-4" />
      </button>
      <span aria-live="polite" className="min-w-8 text-center font-semibold tabular-nums">
        {value}
      </span>
      <button type="button" aria-label="One more" disabled={value >= max} onClick={() => onChange(value + 1)} className={step}>
        <Plus aria-hidden className="size-4" />
      </button>
    </div>
  );
}
