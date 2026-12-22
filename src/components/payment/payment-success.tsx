"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CircleAlert, CircleCheck, CircleHelp } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Button, ButtonLink } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/feedback";
import { api } from "@/lib/api";
import { ApiError, errorMessage } from "@/lib/api-error";
import { formatRange, money, shortId } from "@/lib/format";
import { keys } from "@/lib/query-keys";
import { PaymentResult } from "./result";

export function ConfirmingPayment() {
  return (
    <div role="status" className="flex flex-col gap-5">
      <Skeleton className="size-12 rounded-full" />
      <p className="text-2xl font-bold">Confirming your payment…</p>
      <p className="text-muted">This takes a few seconds. Please keep this page open.</p>
    </div>
  );
}

/**
 * Reaching this URL proves nothing, as anyone can type it. The backend asks
 * Stripe whether the session was really paid, and only then marks the order PAID.
 */
export function PaymentSuccess() {
  const client = useQueryClient();
  const sessionId = useSearchParams().get("session_id") ?? "";

  // Confirming twice is harmless on the backend, so it can run as a query and be retried.
  const { data, error, isPending, isFetching, refetch } = useQuery({
    queryKey: keys.confirmation(sessionId),
    queryFn: async () => {
      const payment = await api.payments.confirm(sessionId);
      void client.invalidateQueries({ queryKey: keys.rentals });
      void client.invalidateQueries({ queryKey: keys.payments });
      return payment;
    },
    enabled: sessionId !== "",
    staleTime: Infinity,
  });

  const myRentals = (
    <ButtonLink href="/dashboard/customer" variant="outline">
      My rentals
    </ButtonLink>
  );

  if (!sessionId || (error instanceof ApiError && (error.status === 403 || error.status === 404))) {
    return (
      <PaymentResult icon={CircleHelp} tone="neutral" title="We can't find this payment" actions={myRentals}>
        The link may be incomplete or belong to another account. Your orders show what has been paid.
      </PaymentResult>
    );
  }
  if (isPending) return <ConfirmingPayment />;
  if (!data) {
    const unpaid = error instanceof ApiError && error.status === 400;
    return (
      <PaymentResult
        icon={CircleAlert}
        tone="bad"
        title={unpaid ? "This payment isn't complete" : "We couldn't confirm your payment"}
        actions={
          <>
            <Button loading={isFetching} onClick={() => void refetch()}>
              Check again
            </Button>
            {myRentals}
          </>
        }
      >
        {unpaid
          ? "Stripe hasn't received the money for this order. You can pay from your rentals."
          : `${errorMessage(error)} If you've already paid, don't pay again. Check again in a moment.`}
      </PaymentResult>
    );
  }

  const order = data.rentalOrder;
  return (
    <PaymentResult
      icon={CircleCheck}
      tone="good"
      title="Payment received"
      actions={
        <>
          <ButtonLink href={`/dashboard/customer/orders/${order.id}`}>View order</ButtonLink>
          {myRentals}
        </>
      }
    >
      You paid <strong className="text-ink">{money(data.amount)}</strong> for order {shortId(order.id)}. Your gear is booked
      for {formatRange(order.startDate, order.endDate)}.
    </PaymentResult>
  );
}
