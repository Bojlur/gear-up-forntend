import type { Money } from "./types";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function money(value: Money) {
  return currency.format(Number(value));
}

/**
 * Rental dates are calendar days. The API stores them as UTC midnight, so they
 * are always read and printed in UTC to avoid slipping a day in other zones.
 */
const day = new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export function formatDay(value: string) {
  return day.format(new Date(value));
}

export function formatRange(start: string, end: string) {
  return `${formatDay(start)} – ${formatDay(end)}`;
}

export function rentalDays(start: string, end: string) {
  return Math.max(1, Math.ceil((Date.parse(end) - Date.parse(start)) / 86_400_000));
}

export function plural(count: number, word: string) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

export function shortId(id: string) {
  return `#${id.slice(0, 8)}`;
}

/** Local calendar Date -> "YYYY-MM-DD". */
export function toDayString(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const dayOfMonth = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${dayOfMonth}`;
}

/** "YYYY-MM-DD" or ISO -> local calendar Date, for the date picker. */
export function fromDayString(value: string) {
  const [year, month, date] = value.slice(0, 10).split("-").map(Number);
  return new Date(year, month - 1, date);
}

export function isDayString(value: string | null | undefined): value is string {
  return !!value && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
}

/** The API rejects days before "today" in UTC, so use whichever today is later. */
export function firstRentableDay(now = new Date()) {
  const local = toDayString(now);
  const utc = now.toISOString().slice(0, 10);
  return local > utc ? local : utc;
}
