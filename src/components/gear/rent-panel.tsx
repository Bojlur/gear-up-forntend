"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, type ReactNode } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { DateRangePicker, type DayRange } from "@/components/ui/date-range-picker";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { useMounted } from "@/hooks/use-mounted";
import { useSession } from "@/hooks/use-session";
import { api } from "@/lib/api";
import { firstRentableDay, formatRange, isDayString, money, plural, rentalDays } from "@/lib/format";
import { ACTIVE_STATUSES } from "@/lib/order-status";
import { keys } from "@/lib/query-keys";
import type { Gear } from "@/lib/types";
import { useRentalBag } from "@/store/rental-bag";

/** Turns a suggested range (from the URL or the bag) into one that can still be booked. */
function usable(from: string | null | undefined, to: string | null | undefined): DayRange | null {
  if (!isDayString(from) || !isDayString(to) || from >= to || from < firstRentableDay()) return null;
  return { from, to };
}

export function RentPanel({ gear }: { gear: Gear }) {
  const router = useRouter();
  const params = useSearchParams();
  const mounted = useMounted();
  const { data: user, isPending: sessionPending } = useSession();
  const bag = useRentalBag();

  const [picked, setPicked] = useState<DayRange | null>(null);
  const [quantity, setQuantity] = useState(1);

  // The customer's own active bookings of this item can't be booked over.
  const rentals = useQuery({ queryKey: keys.rentals, queryFn: api.rentals.mine, enabled: user?.role === "CUSTOMER" });
  const blocked = (rentals.data ?? [])
    .filter((order) => ACTIVE_STATUSES.includes(order.status) && order.items.some((item) => item.gearItemId === gear.id))
    .map((order) => ({ from: order.startDate.slice(0, 10), to: order.endDate.slice(0, 10) }));

  if (!gear.isAvailable || gear.availableStock < 1) {
    return (
      <Notice title={gear.isAvailable ? "All rented out" : "Not available right now"}>
        {gear.isAvailable
          ? "Every unit is out with a customer. It can be booked again once one is returned."
          : "The provider has paused this listing."}
      </Notice>
    );
  }
  if (user && user.role !== "CUSTOMER") {
    return <Notice title="Renting needs a customer account">You&apos;re logged in as {user.role === "ADMIN" ? "an admin" : "a provider"}.</Notice>;
  }

  // Order of preference: picked here, passed from the gear list, already in the bag.
  const suggested = mounted ? (usable(params.get("from"), params.get("to")) ?? usable(bag.range.from, bag.range.to)) : null;
  const range = picked ?? suggested ?? {};
  const { from, to } = range;
  const days = from && to ? rentalDays(from, to) : 0;
  const clash = !!from && !!to && blocked.some((booking) => from <= booking.to && to >= booking.from);
  const ready = days > 0 && !clash;
  const movesOthers =
    ready &&
    bag.items.some((item) => item.gearItemId !== gear.id) &&
    (bag.range.from !== from || bag.range.to !== to);

  const add = () => bag.add(gear, quantity, { from, to });

  return (
    <section aria-label="Rent this gear" className="rounded-lg border border-line bg-surface p-5">
      <h2 className="text-lg">Choose your dates</h2>
      <p aria-live="polite" className="mt-1 mb-3 text-sm text-muted">
        {from && to ? `${formatRange(from, to)}, ${plural(days, "day")}` : from ? "Now pick the return day" : "Pick the day you'll collect it"}
      </p>
      <DateRangePicker value={range} onChange={setPicked} blocked={blocked} />
      {blocked.length > 0 && !clash && (
        <p className="mt-2 text-sm text-muted">Crossed-out future days are ones you&apos;ve already booked.</p>
      )}
      {clash && (
        <p role="alert" className="mt-2 text-sm text-danger">
          You already have this item booked on some of these days. Pick other dates.
        </p>
      )}

      <div className="mt-4 flex items-center justify-between gap-4 border-t border-line pt-4">
        <div>
          <p className="text-sm font-medium">Quantity</p>
          <p className="text-sm text-muted">{gear.availableStock} available</p>
        </div>
        <QuantityStepper value={quantity} max={gear.availableStock} onChange={setQuantity} />
      </div>

      {ready && (
        <div className="mt-4 flex items-baseline justify-between gap-4 border-t border-line pt-4">
          <p className="text-sm text-muted tabular-nums">
            {money(gear.pricePerDay)} × {plural(days, "day")}
            {quantity > 1 && ` × ${quantity}`}
          </p>
          <p className="text-xl font-bold tabular-nums">{money(Number(gear.pricePerDay) * days * quantity)}</p>
        </div>
      )}
      {movesOthers && (
        <p className="mt-3 text-sm text-muted">
          An order has one set of dates, so the other items in your bag will move to these dates too.
        </p>
      )}

      <div className="mt-5 flex flex-col gap-3">
        <Button
          variant="accent"
          size="lg"
          disabled={!ready || sessionPending}
          onClick={() => {
            add();
            // Guests are sent to log in by proxy.ts and come back to checkout.
            router.push("/checkout");
          }}
        >
          Rent now
        </Button>
        <Button
          variant="outline"
          disabled={!ready || sessionPending}
          onClick={() => {
            add();
            toast.success(`${gear.name} added to your bag`);
          }}
        >
          Add to bag
        </Button>
      </div>
      <p className="mt-3 text-sm text-muted">You pay only after the provider confirms.</p>
    </section>
  );
}

function Notice({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-line bg-sunken p-5">
      <h2 className="text-lg">{title}</h2>
      <p className="mt-1 text-sm text-muted">{children}</p>
    </section>
  );
}
