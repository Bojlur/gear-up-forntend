import Link from "next/link";
import { Skeleton } from "@/components/ui/feedback";
import { money } from "@/lib/format";
import type { Gear } from "@/lib/types";
import { cn } from "@/lib/utils";
import { GearImage } from "./gear-image";

export function GearCard({ gear, query = "", eager }: { gear: Gear; query?: string; eager?: boolean }) {
  const inStock = gear.isAvailable && gear.availableStock > 0;
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-lg border border-line bg-surface hover:border-control">
      <div className="relative aspect-4/3 overflow-hidden bg-sunken">
        <GearImage
          src={gear.images[0]}
          alt={gear.name}
          eager={eager}
          sizes="(min-width: 1280px) 20rem, (min-width: 640px) 45vw, 95vw"
          className={cn("transition-transform duration-300 group-hover:scale-103", !inStock && "grayscale")}
        />
      </div>
      <div className="flex flex-1 flex-col gap-1 p-4">
        <p className="truncate text-sm text-muted">{[gear.category?.name, gear.brand].filter(Boolean).join(" · ")}</p>
        <h3 className="line-clamp-2 font-semibold">
          {/* The link's ::after covers the card, so the whole card is clickable. */}
          <Link href={`/gear/${gear.id}${query}`} className="after:absolute after:inset-0">
            {gear.name}
          </Link>
        </h3>
        <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-3 pt-3">
          <p>
            <span className="text-lg font-bold tabular-nums">{money(gear.pricePerDay)}</span>
            <span className="text-sm text-muted"> / day</span>
          </p>
          <p className={cn("text-sm font-medium", inStock ? "text-pine" : "text-danger")}>
            {inStock ? `${gear.availableStock} available` : "Rented out"}
          </p>
        </div>
      </div>
    </article>
  );
}

export function GearCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface">
      <Skeleton className="aspect-4/3 rounded-none" />
      <div className="flex flex-col gap-2 p-4">
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-5 w-4/5" />
        <Skeleton className="mt-3 h-6 w-2/5" />
      </div>
    </div>
  );
}
