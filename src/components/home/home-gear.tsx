import { ArrowRight } from "lucide-react";
import { connection } from "next/server";
import Link from "next/link";
import { GearCard, GearCardSkeleton } from "@/components/gear/gear-card";
import { Skeleton } from "@/components/ui/feedback";
import { getHomeData } from "@/lib/server-data";

const GRID = "grid gap-5 sm:grid-cols-2 lg:grid-cols-4";

export async function HomeGear() {
  // Wait for a real request, so a build never depends on the API being up.
  await connection();
  const home = await getHomeData().catch(() => null);

  if (!home) {
    return (
      <p role="alert" className="rounded-lg border border-line bg-surface p-5 text-muted">
        We couldn&apos;t load the latest gear. Refresh the page to try again.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-16">
      {home.categories.length > 0 && (
        <section>
          <h2 className="mb-5 text-2xl">Browse by category</h2>
          <ul className="flex flex-wrap gap-3">
            {home.categories.map((category) => (
              <li key={category.id}>
                <Link
                  href={`/gear?category=${category.id}`}
                  className="flex h-12 items-center rounded-md border border-control bg-surface px-5 font-semibold hover:border-pine hover:text-pine"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      {home.newest.length > 0 && (
        <section>
          <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
            <h2 className="text-2xl">Just added</h2>
            <Link href="/gear" className="inline-flex items-center gap-1 font-semibold text-pine hover:underline">
              See all gear <ArrowRight aria-hidden className="size-4" />
            </Link>
          </div>
          <div className={GRID}>
            {home.newest.map((gear) => (
              <GearCard key={gear.id} gear={gear} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export function HomeGearSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading gear</span>
      <Skeleton className="mb-5 h-8 w-48" />
      <div className={GRID}>
        {[0, 1, 2, 3].map((card) => (
          <GearCardSkeleton key={card} />
        ))}
      </div>
    </div>
  );
}
