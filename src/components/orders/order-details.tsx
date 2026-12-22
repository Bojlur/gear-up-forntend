"use client";

import { useQuery } from "@tanstack/react-query";
import { PackageX } from "lucide-react";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/feedback";
import { Stars } from "@/components/ui/stars";
import { useOrderReviews } from "@/hooks/use-order-reviews";
import { api } from "@/lib/api";
import { ApiError } from "@/lib/api-error";
import { shortId } from "@/lib/format";
import { ACTIVE_STATUSES, RENTAL_STATUS } from "@/lib/order-status";
import { keys } from "@/lib/query-keys";
import type { RentalOrder } from "@/lib/types";
import { OrderActions } from "./order-actions";
import { OrderSummary } from "./order-summary";
import { OrderTimeline } from "./order-timeline";
import { ReviewForm } from "./review-form";

export function OrderDetailsSkeleton() {
  return (
    <div role="status" className="flex flex-col gap-5">
      <span className="sr-only">Loading order</span>
      <Skeleton className="h-10 w-64" />
      <Skeleton className="h-16 w-full" />
      <Skeleton className="h-64 w-full" />
    </div>
  );
}

export function OrderDetails({ id }: { id: string }) {
  const { data: order, error, isPending, isError, refetch } = useQuery({
    queryKey: keys.rental(id),
    queryFn: () => api.rentals.byId(id),
    // Follow the provider's updates while the order is still moving.
    refetchInterval: ({ state }) => (state.data && ACTIVE_STATUSES.includes(state.data.status) ? 30_000 : false),
  });

  if (isPending) return <OrderDetailsSkeleton />;
  if (isError && !order) {
    if (error instanceof ApiError && (error.status === 403 || error.status === 404)) {
      return (
        <EmptyState
          icon={PackageX}
          title="Order not found"
          action={<ButtonLink href="/dashboard/customer">See my rentals</ButtonLink>}
        >
          It may belong to another account, or the link is incomplete.
        </EmptyState>
      );
    }
    return <ErrorState title="Your order didn't load" error={error} onRetry={() => void refetch()} />;
  }

  const status = RENTAL_STATUS[order.status];
  return (
    <div className="flex flex-col gap-8">
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-3xl">Order {shortId(order.id)}</h1>
            <StatusBadge status={status} />
          </div>
          <p className="mt-2 text-muted">{status.customerNote}</p>
        </div>
        <OrderActions order={order} />
      </header>

      <OrderTimeline status={order.status} />

      <OrderSummary order={order} />

      {order.status === "RETURNED" && <OrderReviews order={order} />}
    </div>
  );
}

function OrderReviews({ order }: { order: RentalOrder }) {
  const reviews = useOrderReviews(order);
  return (
    <section id="reviews" className="max-w-2xl scroll-mt-24">
      <h2 className="mb-4 text-xl">Your reviews</h2>
      <ul className="flex flex-col gap-4">
        {reviews.map(({ item, review, isPending }) => (
          <li key={item.id} className="rounded-lg border border-line bg-surface p-5">
            {isPending ? (
              <Skeleton className="h-24 w-full" />
            ) : review ? (
              <>
                <p className="font-semibold">{item.gearItem.name}</p>
                <Stars value={review.rating} className="mt-1" />
                {review.comment && <p className="mt-2 break-words whitespace-pre-line">{review.comment}</p>}
              </>
            ) : (
              <ReviewForm gearItemId={item.gearItemId} rentalOrderId={order.id} gearName={item.gearItem.name} />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
