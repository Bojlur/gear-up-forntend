"use client";

import { useQuery } from "@tanstack/react-query";
import { ErrorState, Skeleton } from "@/components/ui/feedback";
import { Stars } from "@/components/ui/stars";
import { api } from "@/lib/api";
import { formatDay, plural } from "@/lib/format";
import { keys } from "@/lib/query-keys";

function useReviews(gearId: string) {
  return useQuery({ queryKey: keys.reviews(gearId), queryFn: () => api.gear.reviews(gearId) });
}

/** Short rating line next to the title. Shares its request with <GearReviews>. */
export function RatingSummary({ gearId }: { gearId: string }) {
  const { data, isPending } = useReviews(gearId);
  if (isPending) return <Skeleton className="h-5 w-36" />;
  if (!data) return null;
  if (data.totalReviews === 0) return <p className="text-sm text-muted">No reviews yet</p>;
  return (
    <a href="#reviews" className="inline-flex items-center gap-2 text-sm hover:underline">
      <Stars value={data.averageRating} />
      {data.averageRating.toFixed(1)} ({plural(data.totalReviews, "review")})
    </a>
  );
}

export function GearReviews({ gearId }: { gearId: string }) {
  const { data, error, isPending, isError, refetch } = useReviews(gearId);
  return (
    <section id="reviews" className="scroll-mt-24">
      <h2 className="mb-4 text-xl">Reviews</h2>
      {isPending ? (
        <div role="status" className="flex flex-col gap-3">
          <span className="sr-only">Loading reviews</span>
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-20 w-full" />
        </div>
      ) : isError ? (
        <ErrorState title="Reviews didn't load" error={error} onRetry={() => void refetch()} />
      ) : data.reviews.length === 0 ? (
        <p className="text-muted">No one has reviewed this yet. Reviews come from customers who have returned the gear.</p>
      ) : (
        <ul className="divide-y divide-line border-y border-line">
          {data.reviews.map((review) => (
            <li key={review.id} className="py-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-semibold">{review.customer.name}</p>
                <p className="text-sm text-muted">{formatDay(review.createdAt)}</p>
              </div>
              <Stars value={review.rating} className="mt-1" />
              {review.comment && <p className="mt-2 break-words whitespace-pre-line">{review.comment}</p>}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
