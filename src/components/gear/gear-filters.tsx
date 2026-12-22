"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import { Button } from "@/components/ui/button";
import { DateRangePicker, type DayRange } from "@/components/ui/date-range-picker";
import { SelectField, TextField } from "@/components/ui/field";
import { api } from "@/lib/api";
import type { GearSearch } from "@/lib/gear-filters";
import { formatRange } from "@/lib/format";
import { keys } from "@/lib/query-keys";

export type FilterChange = Partial<Record<keyof GearSearch, string | undefined>>;

const DEBOUNCE_MS = 350;

/** Text input that reports its value once typing pauses, so we don't fetch on every key. */
export function DebouncedField({
  value,
  onCommit,
  ...props
}: Omit<ComponentProps<typeof TextField>, "value" | "onChange" | "ref"> & {
  value: string;
  onCommit: (value: string) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const committed = useRef(value);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Follow changes that came from elsewhere: the back button or "Clear filters".
  useEffect(() => {
    if (value === committed.current) return;
    clearTimeout(timer.current);
    committed.current = value;
    if (input.current) input.current.value = value;
  }, [value]);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <TextField
      {...props}
      ref={input}
      defaultValue={value}
      onChange={(event) => {
        const next = event.target.value.trim();
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          committed.current = next;
          onCommit(next);
        }, DEBOUNCE_MS);
      }}
    />
  );
}

/** Holds a half-picked range locally and updates the URL once both ends are chosen. */
function DatePicker({ search, onChange }: { search: GearSearch; onChange: (change: FilterChange) => void }) {
  const [draft, setDraft] = useState<DayRange | null>(null);
  const applied = { from: search.from, to: search.to };
  return (
    <DateRangePicker
      value={draft ?? applied}
      onChange={(range) => {
        const complete = !!range.from && !!range.to;
        setDraft(complete || !range.from ? null : range);
        if (complete || !range.from) onChange({ from: range.from, to: range.to });
      }}
    />
  );
}

export function GearFilters({
  search,
  onChange,
  onClear,
}: {
  search: GearSearch;
  onChange: (change: FilterChange) => void;
  onClear: () => void;
}) {
  const categories = useQuery({ queryKey: keys.categories, queryFn: api.categories.list, staleTime: 5 * 60_000 });
  const priceError =
    search.minPrice && search.maxPrice && Number(search.minPrice) > Number(search.maxPrice)
      ? "Minimum is higher than maximum"
      : undefined;

  return (
    <div className="flex flex-col gap-6">
      <SelectField
        label="Category"
        value={search.category}
        onChange={(event) => onChange({ category: event.target.value })}
        error={categories.isError ? "Categories didn't load" : undefined}
      >
        <option value="">All categories</option>
        {categories.data?.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </SelectField>

      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">Price per day (USD)</legend>
        <div className="grid grid-cols-2 gap-3">
          <DebouncedField
            label="Minimum price"
            hideLabel
            placeholder="Min"
            type="number"
            min={0}
            inputMode="decimal"
            value={search.minPrice}
            onCommit={(minPrice) => onChange({ minPrice })}
          />
          <DebouncedField
            label="Maximum price"
            hideLabel
            placeholder="Max"
            type="number"
            min={0}
            inputMode="decimal"
            value={search.maxPrice}
            onCommit={(maxPrice) => onChange({ maxPrice })}
          />
        </div>
        {priceError && (
          <p role="alert" className="mt-1.5 text-sm text-danger">
            {priceError}
          </p>
        )}
      </fieldset>

      <DebouncedField label="Brand" value={search.brand} onCommit={(brand) => onChange({ brand })} />

      <label className="flex items-center gap-3 text-sm font-medium">
        <input
          type="checkbox"
          className="size-5 accent-pine"
          checked={search.inStock || !!search.from}
          disabled={!!search.from}
          onChange={(event) => onChange({ inStock: event.target.checked ? "true" : undefined })}
        />
        Available now only
      </label>

      <details className="rounded-md border border-line bg-surface p-3" open={!!search.from || undefined}>
        <summary className="cursor-pointer text-sm font-medium">
          {search.from && search.to ? formatRange(search.from, search.to) : "Rental dates"}
        </summary>
        <div className="mt-2">
          <DatePicker search={search} onChange={onChange} />
        </div>
      </details>

      <Button variant="outline" onClick={onClear}>
        Clear filters
      </Button>
    </div>
  );
}
