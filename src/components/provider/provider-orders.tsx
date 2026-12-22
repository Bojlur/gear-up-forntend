"use client";

import { Inbox } from "lucide-react";
import { useState } from "react";
import { StatusBadge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/ui/feedback";
import { SelectField } from "@/components/ui/field";
import { Cell, Row, Table } from "@/components/ui/table";
import { useProviderOrders, useSetOrderStatus } from "@/hooks/use-provider";
import { useSession } from "@/hooks/use-session";
import { formatDay, formatRange, money, shortId, toDayString } from "@/lib/format";
import { PROVIDER_ACTION, RENTAL_STATUS, RENTAL_STATUSES } from "@/lib/order-status";
import type { RentalOrder, RentalStatus } from "@/lib/types";

export function ProviderOrders() {
  const [filter, setFilter] = useState<RentalStatus | "">("");
  const { data, error, isPending, isError, refetch } = useProviderOrders();

  if (isPending) return <TableSkeleton />;
  if (isError) return <ErrorState title="Orders didn't load" error={error} onRetry={() => void refetch()} />;
  if (data.length === 0) {
    return (
      <EmptyState icon={Inbox} title="No orders yet">
        When a customer books your gear, the order appears here for you to confirm.
      </EmptyState>
    );
  }

  const shown = filter ? data.filter((order) => order.status === filter) : data;
  return (
    <>
      <div className="mb-5 w-full sm:w-60">
        <SelectField
          label="Status"
          value={filter}
          onChange={(event) => setFilter(event.target.value as RentalStatus | "")}
        >
          <option value="">All orders ({data.length})</option>
          {RENTAL_STATUSES.map((status) => (
            <option key={status} value={status}>
              {RENTAL_STATUS[status].label} ({data.filter((order) => order.status === status).length})
            </option>
          ))}
        </SelectField>
      </div>
      {shown.length === 0 ? (
        <p className="text-muted">No orders with this status.</p>
      ) : (
        <Table label="Incoming orders" columns={["Order", "Gear", "Dates", "Your total", "Status", "Next step"]}>
          {shown.map((order) => (
            <OrderRow key={order.id} order={order} />
          ))}
        </Table>
      )}
    </>
  );
}

function OrderRow({ order }: { order: RentalOrder }) {
  const { data: user } = useSession();
  const update = useSetOrderStatus();
  const action = PROVIDER_ACTION[order.status];

  // An order can mix gear from several providers. Show this provider's part only.
  const mine = user ? order.items.filter((item) => item.gearItem.providerId === user.id) : order.items;
  const total = mine.reduce((sum, item) => sum + Number(item.subtotal), 0);
  const overdue = order.status === "PICKED_UP" && order.endDate.slice(0, 10) < toDayString(new Date());

  return (
    <Row>
      <Cell>
        <p className="font-semibold">{shortId(order.id)}</p>
        <p className="text-muted">{formatDay(order.createdAt)}</p>
      </Cell>
      <Cell>
        <ul>
          {mine.map((item) => (
            <li key={item.id} className="break-words">
              {item.quantity} × {item.gearItem.name}
            </li>
          ))}
        </ul>
        {mine.length < order.items.length && <p className="text-muted">Also has gear from another provider</p>}
      </Cell>
      <Cell label="Dates">
        <span>
          {formatRange(order.startDate, order.endDate)}
          {overdue && <span className="block font-semibold text-danger">Overdue</span>}
        </span>
      </Cell>
      <Cell label="Your total" className="font-semibold tabular-nums">
        {money(total)}
      </Cell>
      <Cell label="Status">
        <StatusBadge status={RENTAL_STATUS[order.status]} />
      </Cell>
      <Cell>
        {action ? (
          <Button
            size="sm"
            className="w-full lg:w-auto"
            disabled={update.isPending}
            aria-label={`${action.label}, order ${shortId(order.id)}`}
            onClick={() => update.mutate({ id: order.id, status: action.next })}
          >
            {action.label}
          </Button>
        ) : (
          <span className="text-muted">{order.status === "CONFIRMED" ? "Waiting for payment" : "Nothing to do"}</span>
        )}
      </Cell>
    </Row>
  );
}
