"use client";

import { PackagePlus, Pencil, Plus } from "lucide-react";
import Link from "next/link";
import { Stat } from "@/components/dashboard/stat";
import { GearImage } from "@/components/gear/gear-image";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, ErrorState, TableSkeleton } from "@/components/ui/feedback";
import { Cell, Row, Table } from "@/components/ui/table";
import { useProviderGear, useProviderOrders, useSetAvailability } from "@/hooks/use-provider";
import { money } from "@/lib/format";
import type { Gear } from "@/lib/types";
import { DeleteGear } from "./delete-gear";

export function ProviderOverview() {
  const gear = useProviderGear();
  const orders = useProviderOrders();
  const count = (...statuses: string[]) => orders.data?.filter((order) => statuses.includes(order.status)).length;

  return (
    <div className="flex flex-col gap-12">
      {orders.isError ? (
        <ErrorState title="Your orders didn't load" error={orders.error} onRetry={() => void orders.refetch()} />
      ) : (
        <dl className="grid gap-4 sm:grid-cols-3">
          <Stat label="Gear listed" value={gear.data?.length} />
          <Stat label="Active rentals" value={count("PAID", "PICKED_UP")} note="Paid or out with a customer" />
          <Stat label="Pending orders" value={count("PLACED")} note="Waiting for you to confirm" />
        </dl>
      )}

      <section>
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-2xl">Inventory</h2>
          <ButtonLink href="/dashboard/provider/gear/new">
            <Plus aria-hidden className="size-4" /> Add gear
          </ButtonLink>
        </div>
        {gear.isPending ? (
          <TableSkeleton rows={4} />
        ) : gear.isError ? (
          <ErrorState title="Your inventory didn't load" error={gear.error} onRetry={() => void gear.refetch()} />
        ) : gear.data.length === 0 ? (
          <EmptyState icon={PackagePlus} title="No gear listed yet">
            Add your first item with a photo and a daily price, and customers can start booking it.
          </EmptyState>
        ) : (
          <Table label="Your gear" columns={["Gear", "Price per day", "In stock", "Listed", "Actions"]}>
            {gear.data.map((item) => (
              <GearRow key={item.id} gear={item} />
            ))}
          </Table>
        )}
      </section>
    </div>
  );
}

function GearRow({ gear }: { gear: Gear }) {
  const availability = useSetAvailability();
  return (
    <Row>
      <Cell>
        <div className="flex items-center gap-4">
          <div className="relative h-14 w-18 shrink-0 overflow-hidden rounded-md bg-sunken">
            <GearImage src={gear.images[0]} alt="" sizes="5rem" />
          </div>
          <div className="min-w-0">
            <Link href={`/gear/${gear.id}`} className="font-semibold break-words hover:underline">
              {gear.name}
            </Link>
            <p className="text-muted">{gear.category?.name}</p>
          </div>
        </div>
      </Cell>
      <Cell label="Price per day" className="tabular-nums">
        {money(gear.pricePerDay)}
      </Cell>
      <Cell label="In stock" className="tabular-nums">
        {gear.availableStock} of {gear.stock}
      </Cell>
      <Cell label="Listed">
        <input
          type="checkbox"
          role="switch"
          aria-label={`List ${gear.name}`}
          checked={gear.isAvailable}
          disabled={availability.isPending}
          onChange={(event) => availability.mutate({ id: gear.id, isAvailable: event.target.checked })}
          className="relative h-6 w-10 cursor-pointer appearance-none rounded-full bg-control transition-colors before:absolute before:top-1 before:left-1 before:size-4 before:rounded-full before:bg-surface before:transition-transform checked:bg-pine checked:before:translate-x-4"
        />
      </Cell>
      <Cell>
        <div className="flex items-center justify-end gap-1 lg:justify-start">
          <ButtonLink href={`/dashboard/provider/gear/${gear.id}/edit`} variant="outline" size="sm">
            <Pencil aria-hidden className="size-4" /> Edit<span className="sr-only"> {gear.name}</span>
          </ButtonLink>
          <DeleteGear gear={gear} />
        </div>
      </Cell>
    </Row>
  );
}
