import Link from "next/link";
import { GearImage } from "@/components/gear/gear-image";
import { formatDay, formatRange, money, plural, rentalDays } from "@/lib/format";
import type { RentalOrder } from "@/lib/types";

/** Dates, items and total of one order. */
export function OrderSummary({ order }: { order: RentalOrder }) {
  const days = rentalDays(order.startDate, order.endDate);
  return (
    <section className="rounded-lg border border-line bg-surface">
      <dl className="grid gap-5 border-b border-line p-5 text-sm sm:grid-cols-3">
        <div>
          <dt className="text-muted">Rental dates</dt>
          <dd className="mt-1 font-medium">{formatRange(order.startDate, order.endDate)}</dd>
        </div>
        <div>
          <dt className="text-muted">Length</dt>
          <dd className="mt-1 font-medium">{plural(days, "day")}</dd>
        </div>
        <div>
          <dt className="text-muted">Ordered on</dt>
          <dd className="mt-1 font-medium">{formatDay(order.createdAt)}</dd>
        </div>
      </dl>
      <ul className="divide-y divide-line px-5">
        {order.items.map((item) => (
          <li key={item.id} className="flex items-center gap-4 py-4">
            <div className="relative h-16 w-20 shrink-0 overflow-hidden rounded-md bg-sunken">
              <GearImage src={item.gearItem.images[0]} alt="" sizes="5rem" />
            </div>
            <div className="min-w-0 flex-1">
              <Link href={`/gear/${item.gearItemId}`} className="font-semibold break-words hover:underline">
                {item.gearItem.name}
              </Link>
              <p className="text-sm text-muted tabular-nums">
                {money(item.pricePerDay)} × {plural(days, "day")}
                {item.quantity > 1 && ` × ${item.quantity}`}
              </p>
            </div>
            <p className="font-semibold tabular-nums">{money(item.subtotal)}</p>
          </li>
        ))}
      </ul>
      <p className="flex items-baseline justify-between border-t border-line p-5 font-semibold">
        Total <span className="text-xl font-bold tabular-nums">{money(order.totalAmount)}</span>
      </p>
    </section>
  );
}
