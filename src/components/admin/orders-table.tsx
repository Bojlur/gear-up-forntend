"use client";

import { StatusBadge } from "@/components/ui/badge";
import { SelectField } from "@/components/ui/field";
import { Cell, Row } from "@/components/ui/table";
import { useAdminRentals, useListQuery } from "@/hooks/use-admin";
import { formatDay, formatRange, money, shortId } from "@/lib/format";
import { RENTAL_STATUS, RENTAL_STATUSES } from "@/lib/order-status";
import type { AdminRentalOrder } from "@/lib/types";
import { PagedTable } from "./paged-table";

/** An order can have several payment attempts, so look for the one that went through. */
function paymentText({ payments }: AdminRentalOrder) {
  if (payments.some((payment) => payment.status === "COMPLETED")) return "Paid";
  return payments.length > 0 ? "Started, not paid" : "None";
}

export function OrdersTable() {
  const { query, setFilter, setPage } = useListQuery({ status: "" });
  const orders = useAdminRentals(query);
  return (
    <>
      <div className="mb-6 w-full sm:w-60">
        <SelectField label="Status" value={query.status} onChange={(event) => setFilter({ status: event.target.value })}>
          <option value="">All orders</option>
          {RENTAL_STATUSES.map((status) => (
            <option key={status} value={status}>
              {RENTAL_STATUS[status].label}
            </option>
          ))}
        </SelectField>
      </div>
      <PagedTable
        query={orders}
        label="All orders"
        columns={["Order", "Customer", "Gear", "Dates", "Total", "Payment", "Status"]}
        empty="No orders with this status."
        onPage={setPage}
      >
        {(order) => (
          <Row key={order.id}>
            <Cell>
              <p className="font-semibold">{shortId(order.id)}</p>
              <p className="whitespace-nowrap text-muted">{formatDay(order.createdAt)}</p>
            </Cell>
            <Cell label="Customer">
              <div className="min-w-0 text-right lg:text-left">
                <p className="break-words">{order.customer.name}</p>
                <p className="break-all text-muted">{order.customer.email}</p>
              </div>
            </Cell>
            <Cell>
              <ul>
                {order.items.map((item) => (
                  <li key={item.id} className="break-words">
                    {item.quantity} × {item.gearItem.name}
                  </li>
                ))}
              </ul>
            </Cell>
            <Cell label="Dates">{formatRange(order.startDate, order.endDate)}</Cell>
            <Cell label="Total" className="font-semibold tabular-nums">
              {money(order.totalAmount)}
            </Cell>
            <Cell label="Payment">{paymentText(order)}</Cell>
            <Cell label="Status">
              <StatusBadge status={RENTAL_STATUS[order.status]} />
            </Cell>
          </Row>
        )}
      </PagedTable>
    </>
  );
}
