"use client";

import { DayPicker, type Matcher } from "react-day-picker";
import { useMounted } from "@/hooks/use-mounted";
import { firstRentableDay, fromDayString, toDayString } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Skeleton } from "./feedback";

export interface DayRange {
  from?: string;
  to?: string;
}

/** Range calendar. Past days and `blocked` ranges can't be picked or spanned. */
export function DateRangePicker({
  value,
  onChange,
  blocked = [],
  disabled,
}: {
  value: DayRange;
  onChange: (range: DayRange) => void;
  blocked?: { from: string; to: string }[];
  disabled?: boolean;
}) {
  // "Today" depends on the visitor's time zone, which the server doesn't know,
  // so the calendar is only drawn in the browser.
  const mounted = useMounted();
  if (!mounted) return <Skeleton className="h-80 w-full" />;

  const first = fromDayString(firstRentableDay());
  const unavailable: Matcher[] = [
    { before: first },
    ...blocked.map((range) => ({ from: fromDayString(range.from), to: fromDayString(range.to) })),
  ];

  return (
    <DayPicker
      mode="range"
      min={1}
      excludeDisabled
      startMonth={first}
      defaultMonth={value.from ? fromDayString(value.from) : first}
      disabled={disabled ? true : unavailable}
      selected={{
        from: value.from ? fromDayString(value.from) : undefined,
        to: value.to ? fromDayString(value.to) : undefined,
      }}
      onSelect={(range) =>
        onChange({
          from: range?.from && toDayString(range.from),
          to: range?.to && toDayString(range.to),
        })
      }
      classNames={{
        root: cn("w-full select-none", disabled && "opacity-50"),
        months: "relative",
        month: "w-full",
        month_caption: "flex h-10 items-center px-1 text-sm font-semibold",
        nav: "absolute top-0 right-0 z-10 flex gap-1",
        button_previous: "grid size-10 place-items-center rounded-md hover:bg-sunken aria-disabled:opacity-30",
        button_next: "grid size-10 place-items-center rounded-md hover:bg-sunken aria-disabled:opacity-30",
        chevron: "size-4 fill-current",
        month_grid: "w-full table-fixed border-collapse",
        weekday: "h-9 text-xs font-medium text-muted",
        day: "p-0 py-0.5 text-center text-sm tabular-nums",
        day_button:
          "h-10 w-full rounded-md hover:bg-sunken disabled:cursor-not-allowed disabled:text-muted disabled:line-through disabled:opacity-50 disabled:hover:bg-transparent",
        today: "font-bold underline underline-offset-4",
        outside: "opacity-40",
        range_start: "[&>button]:bg-pine [&>button]:text-on-pine [&>button]:hover:bg-pine-strong",
        range_end: "[&>button]:bg-pine [&>button]:text-on-pine [&>button]:hover:bg-pine-strong",
        range_middle: "bg-pine/15",
      }}
    />
  );
}
