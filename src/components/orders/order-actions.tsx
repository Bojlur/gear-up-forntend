"use client";

import { ButtonLink } from "@/components/ui/button";
import { useOrderReviews } from "@/hooks/use-order-reviews";
import type { RentalOrder } from "@/lib/types";
import { CancelOrder } from "./cancel-order";

/** The one thing a customer can do next, depending on the order's status. */
export function OrderActions({ order }: { order: RentalOrder }) {
  const reviews = useOrderReviews(order);

  if (order.status === "PLACED") return <CancelOrder order={order} />;
  if (order.status === "CONFIRMED") {
    return (
      <ButtonLink href={`/dashboard/customer/orders/${order.id}/pay`} variant="accent" size="sm">
        Pay now
      </ButtonLink>
    );
  }
  if (reviews.some(({ review, isPending }) => !review && !isPending)) {
    return (
      <ButtonLink href={`/dashboard/customer/orders/${order.id}#reviews`} size="sm">
        Leave review
      </ButtonLink>
    );
  }
  return null;
}
