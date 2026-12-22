"use client";

import { useQuery } from "@tanstack/react-query";
import { Backpack } from "lucide-react";
import { useState } from "react";
import { OrderCard } from "@/components/orders/order-card";
import { PaymentHistory } from "@/components/orders/payment-history";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/ui/feedback";
import { SelectField } from "@/components/ui/field";
import { api } from "@/lib/api";
import { RENTAL_STATUS, RENTAL_STATUSES } from "@/lib/order-status";
import { keys } from "@/lib/query-keys";
import type { RentalStatus } from "@/lib/types";

export function CustomerDashboard() {
  return (
    <div className="flex flex-col gap-14">
      <Orders />
      <section>
        <h2 className="mb-5 text-2xl">Payments</h2>
        <PaymentHistory />
      </section>
    </div>
  );
}

function Orders() {
  const [filter, setFilter] = useState<RentalStatus | "">("");
  const { data, error, isPending, isError, refetch } = useQuery({ queryKey: keys.rentals, queryFn: api.rentals.mine });

  if (isPending) return <TableSkeleton rows={3} />;
  if (isError) return <ErrorState title="Your orders didn't load" error={error} onRetry={() => void refetch()} />;
  if (data.length === 0) {
    return (
      <EmptyState icon={Backpack} title="No rentals yet" action={<ButtonLink href="/gear">Browse gear</ButtonLink>}>
        Once you place an order, you can follow it here.
      </EmptyState>
    );
  }

  const shown = filter ? data.filter((order) => order.status === filter) : data;
  return (
    <section>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-2xl">Orders</h2>
        <div className="w-52">
          <SelectField
            label="Show orders by status"
            hideLabel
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
      </div>
      {shown.length === 0 ? (
        <p className="text-muted">No orders with this status.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {shown.map((order, index) => (
            <OrderCard key={order.id} order={order} eager={index < 3} />
          ))}
        </ul>
      )}
    </section>
  );
}
