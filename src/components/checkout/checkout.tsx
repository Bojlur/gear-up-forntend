"use client";

import { useMutation, useQueries, useQuery, useQueryClient } from "@tanstack/react-query";
import { ShoppingBag, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { GearImage } from "@/components/gear/gear-image";
import { Button, ButtonLink } from "@/components/ui/button";
import { DateRangePicker, type DayRange } from "@/components/ui/date-range-picker";
import { EmptyState, ErrorState, Skeleton } from "@/components/ui/feedback";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { api } from "@/lib/api";
import { ApiError } from "@/lib/api-error";
import { formatRange, money, plural, rentalDays } from "@/lib/format";
import { keys } from "@/lib/query-keys";
import { bookedRanges, overlapsAny, usableRange } from "@/lib/rental";
import type { Gear } from "@/lib/types";
import { useBagReady, useRentalBag, type BagItem } from "@/store/rental-bag";

const PLACE_ORDER = ["place-order"];

export function CheckoutSkeleton() {
  return (
    <div role="status" className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <span className="sr-only">Loading your bag</span>
      <Skeleton className="h-64 w-full" />
      <Skeleton className="h-96 w-full" />
    </div>
  );
}

/** Why a line can't be ordered as it stands, or null if it's fine. */
function lineProblem(item: BagItem, gear: Gear | undefined, error: unknown) {
  if (error instanceof ApiError && error.status === 404) return "This listing was removed. Take it out to continue.";
  if (!gear) return null;
  if (!gear.isAvailable || gear.availableStock < 1) return "No longer available. Take it out to continue.";
  if (gear.availableStock < item.quantity) return `Only ${gear.availableStock} left. Lower the quantity to continue.`;
  return null;
}

export function Checkout() {
  const router = useRouter();
  const client = useQueryClient();
  const ready = useBagReady();
  const { items, range, setRange, setQuantity, remove, clear } = useRentalBag();
  const [draft, setDraft] = useState<DayRange | null>(null);

  // The bag may be days old, so prices and stock are always read again here.
  const listings = useQueries({
    queries: items.map((item) => ({
      queryKey: keys.gearItem(item.gearItemId),
      queryFn: () => api.gear.byId(item.gearItemId),
      staleTime: 0,
    })),
  });
  const rentals = useQuery({ queryKey: keys.rentals, queryFn: api.rentals.mine });

  const placeOrder = useMutation({
    mutationKey: PLACE_ORDER,
    mutationFn: api.rentals.create,
    onSuccess: (order) => {
      clear();
      toast.success("Order placed. The provider will confirm your dates.");
      router.push(`/dashboard/customer/orders/${order.id}`);
    },
    // Success or failure, stock and orders on the server may have changed.
    onSettled: () => {
      void client.invalidateQueries({ queryKey: keys.gear });
      void client.invalidateQueries({ queryKey: keys.rentals });
    },
  });

  // Next.js keeps visited pages mounted but hidden, so forget the finished order on leaving.
  const { reset } = placeOrder;
  useEffect(() => reset, [reset]);

  if (!ready || (items.length === 0 && placeOrder.isSuccess)) return <CheckoutSkeleton />;
  if (items.length === 0) {
    return (
      <EmptyState icon={ShoppingBag} title="Your bag is empty" action={<ButtonLink href="/gear">Browse gear</ButtonLink>}>
        Pick some gear and dates, and they&apos;ll show up here.
      </EmptyState>
    );
  }

  const booked = bookedRanges(
    rentals.data,
    items.map((item) => item.gearItemId),
  );
  const dates = usableRange(range.from, range.to);
  const clash = dates ? overlapsAny(dates, booked) : false;
  const days = dates ? rentalDays(dates.from, dates.to) : 0;

  const lines = items.map((item, index) => {
    const { data: gear, error, isPending } = listings[index];
    const price = Number(gear?.pricePerDay ?? item.pricePerDay);
    return { item, gear, price, isPending, problem: lineProblem(item, gear, error) };
  });
  const perDay = lines.reduce((sum, { item, price }) => sum + price * item.quantity, 0);
  const loadFailed = listings.find((query) => query.isError && !(query.error instanceof ApiError && query.error.status === 404));
  const canOrder = !!dates && !clash && !loadFailed && lines.every((line) => !line.isPending && !line.problem);

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
      <section aria-label="Items">
        <ul className="divide-y divide-line border-y border-line">
          {lines.map(({ item, gear, price, problem }) => (
            <li key={item.gearItemId} className="flex gap-4 py-5">
              <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-md border border-line bg-sunken">
                <GearImage src={gear?.images[0] ?? item.image} alt="" sizes="6rem" />
              </div>
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link href={`/gear/${item.gearItemId}`} className="font-semibold break-words hover:underline">
                      {gear?.name ?? item.name}
                    </Link>
                    <p className="text-sm text-muted">{money(price)} / day</p>
                    {gear && price !== item.pricePerDay && (
                      <p className="text-sm text-muted">Price changed from {money(item.pricePerDay)} since you added it.</p>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label={`Remove ${item.name}`}
                    onClick={() => remove(item.gearItemId)}
                    className="-mt-2 -mr-2"
                  >
                    <Trash2 aria-hidden className="size-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <QuantityStepper
                    label={`Quantity of ${item.name}`}
                    value={item.quantity}
                    max={gear?.availableStock ?? item.quantity}
                    onChange={(quantity) => setQuantity(item.gearItemId, quantity)}
                  />
                  {days > 0 && <p className="font-semibold tabular-nums">{money(price * item.quantity * days)}</p>}
                </div>
                {problem && (
                  <p role="alert" className="text-sm text-danger">
                    {problem}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ul>
        {loadFailed && (
          <div className="mt-6">
            <ErrorState
              title="We couldn't check current prices"
              error={loadFailed.error}
              onRetry={() => void client.invalidateQueries({ queryKey: keys.gear })}
            />
          </div>
        )}
      </section>

      <section aria-label="Order summary" className="rounded-lg border border-line bg-surface p-5">
        <h2 className="text-lg">Rental dates</h2>
        <p aria-live="polite" className="mt-1 mb-3 text-sm text-muted">
          {draft?.from ? "Now pick the return day" : dates ? formatRange(dates.from, dates.to) : "Pick the day you'll collect it"}
        </p>
        <DateRangePicker
          value={draft ?? dates ?? {}}
          blocked={booked}
          onChange={(next) => {
            const complete = !!next.from && !!next.to;
            setDraft(complete || !next.from ? null : next);
            if (complete || !next.from) setRange(next);
          }}
        />
        {clash && (
          <p role="alert" className="mt-2 text-sm text-danger">
            You already have one of these items booked on some of these days. Pick other dates.
          </p>
        )}

        <dl className="mt-4 flex flex-col gap-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Per day</dt>
            <dd className="tabular-nums">{money(perDay)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-muted">Length</dt>
            <dd>{days > 0 ? plural(days, "day") : "Choose dates"}</dd>
          </div>
          <div className="flex items-baseline justify-between gap-4 pt-2 text-base font-semibold">
            <dt>Total</dt>
            <dd className="text-xl font-bold tabular-nums">{days > 0 ? money(perDay * days) : "–"}</dd>
          </div>
        </dl>

        <Button
          variant="accent"
          size="lg"
          className="mt-5 w-full"
          disabled={!canOrder || !!draft}
          loading={placeOrder.isPending}
          onClick={() => {
            // A fast second click can land before the button re-renders as disabled.
            if (!dates || client.isMutating({ mutationKey: PLACE_ORDER }) > 0) return;
            placeOrder.mutate({
              startDate: dates.from,
              endDate: dates.to,
              items: items.map(({ gearItemId, quantity }) => ({ gearItemId, quantity })),
            });
          }}
        >
          Place order
        </Button>
        <p className="mt-3 text-sm text-muted">
          Nothing is charged now. You pay after the provider confirms, and can cancel free of charge until then.
        </p>
      </section>
    </div>
  );
}
