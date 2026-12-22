"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { StatusBadge } from "@/components/ui/badge";
import { ErrorState, TableSkeleton } from "@/components/ui/feedback";
import { api } from "@/lib/api";
import { formatDay, money, shortId } from "@/lib/format";
import { PAYMENT_STATUS } from "@/lib/order-status";
import { keys } from "@/lib/query-keys";

export function PaymentHistory() {
  const { data, error, isPending, isError, refetch } = useQuery({ queryKey: keys.payments, queryFn: api.payments.mine });

  if (isPending) return <TableSkeleton rows={2} />;
  if (isError) return <ErrorState title="Payments didn't load" error={error} onRetry={() => void refetch()} />;
  if (data.length === 0) return <p className="text-muted">No payments yet. They appear here once you pay for an order.</p>;

  return (
    <div className="overflow-x-auto rounded-lg border border-line bg-surface">
      <table className="w-full min-w-[34rem] text-left text-sm">
        <thead className="border-b border-line text-muted">
          <tr>
            {["Date", "Order", "Method", "Status", "Amount"].map((heading) => (
              <th key={heading} scope="col" className="px-4 py-3 font-medium last:text-right">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {data.map((payment) => (
            <tr key={payment.id}>
              <td className="px-4 py-3">{formatDay(payment.paidAt ?? payment.createdAt)}</td>
              <td className="px-4 py-3">
                <Link href={`/dashboard/customer/orders/${payment.rentalOrderId}`} className="font-medium underline underline-offset-4">
                  {shortId(payment.rentalOrderId)}
                </Link>
              </td>
              <td className="px-4 py-3">{payment.method === "STRIPE" ? "Stripe" : "SSLCommerz"}</td>
              <td className="px-4 py-3">
                <StatusBadge status={PAYMENT_STATUS[payment.status]} />
              </td>
              <td className="px-4 py-3 text-right font-semibold tabular-nums">{money(payment.amount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
