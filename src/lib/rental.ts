import type { DayRange } from "@/components/ui/date-range-picker";
import { firstRentableDay, isDayString } from "./format";
import { ACTIVE_STATUSES } from "./order-status";
import type { RentalOrder } from "./types";

/** Returns the range only if it is complete and can still be booked. */
export function usableRange(from: string | null | undefined, to: string | null | undefined): Required<DayRange> | null {
  if (!isDayString(from) || !isDayString(to) || from >= to || from < firstRentableDay()) return null;
  return { from, to };
}

/** Days on which the customer already has any of these items out or on order. */
export function bookedRanges(orders: RentalOrder[] | undefined, gearIds: string[]) {
  return (orders ?? [])
    .filter(
      (order) => ACTIVE_STATUSES.includes(order.status) && order.items.some((item) => gearIds.includes(item.gearItemId)),
    )
    .map((order) => ({ from: order.startDate.slice(0, 10), to: order.endDate.slice(0, 10) }));
}

export function overlapsAny(range: DayRange, booked: { from: string; to: string }[]) {
  const { from, to } = range;
  return !!from && !!to && booked.some((booking) => from <= booking.to && to >= booking.from);
}
