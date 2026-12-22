"use client";

import { useQueries } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { keys } from "@/lib/query-keys";
import type { RentalOrder } from "@/lib/types";

/**
 * Finds which items of a returned order already have a review. The orders API
 * doesn't say, so this matches each item's public reviews by order id.
 */
export function useOrderReviews(order: RentalOrder) {
  const items = order.status === "RETURNED" ? order.items : [];
  const queries = useQueries({
    queries: items.map((item) => ({
      queryKey: keys.reviews(item.gearItemId),
      queryFn: () => api.gear.reviews(item.gearItemId),
    })),
  });
  return items.map((item, index) => ({
    item,
    isPending: queries[index].isPending,
    review: queries[index].data?.reviews.find((review) => review.rentalOrderId === order.id),
  }));
}
