import Link from "next/link";
import { GearImage } from "@/components/gear/gear-image";
import { StatusBadge } from "@/components/ui/badge";
import { formatRange, money, plural, rentalDays } from "@/lib/format";
import { RENTAL_STATUS } from "@/lib/order-status";
import type { RentalOrder } from "@/lib/types";
import { OrderActions } from "./order-actions";

export function OrderCard({ order, eager }: { order: RentalOrder; eager?: boolean }) {
  const [first, ...rest] = order.items;
  const status = RENTAL_STATUS[order.status];
  return (
    <li className="flex flex-col gap-4 rounded-lg border border-line bg-surface p-4 sm:flex-row">
      <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-md bg-sunken sm:w-32">
        <GearImage src={first?.gearItem.images[0]} alt="" eager={eager} sizes="(min-width: 640px) 8rem, 95vw" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <h3 className="font-semibold break-words">
            <Link href={`/dashboard/customer/orders/${order.id}`} className="hover:underline">
              {first?.gearItem.name ?? "Order"}
              {rest.length > 0 && ` and ${rest.length} more`}
            </Link>
          </h3>
          <StatusBadge status={status} />
        </div>
        <p className="mt-1 text-sm">
          {formatRange(order.startDate, order.endDate)}, {plural(rentalDays(order.startDate, order.endDate), "day")}
        </p>
        <p className="mt-1 text-sm text-muted">{status.customerNote}</p>
      </div>
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 sm:flex-col sm:items-end">
        <p className="text-lg font-bold tabular-nums">{money(order.totalAmount)}</p>
        <OrderActions order={order} />
      </div>
    </li>
  );
}
