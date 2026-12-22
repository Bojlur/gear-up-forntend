"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { SearchX, SlidersHorizontal } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/feedback";
import { SelectField } from "@/components/ui/field";
import { Pagination } from "@/components/ui/pagination";
import { api, toQuery } from "@/lib/api";
import { plural } from "@/lib/format";
import { SORTS, parseGearSearch, toApiFilters } from "@/lib/gear-filters";
import { keys } from "@/lib/query-keys";
import { cn } from "@/lib/utils";
import { GearCard, GearCardSkeleton } from "./gear-card";
import { DebouncedField, GearFilters, type FilterChange } from "./gear-filters";

export const GRID = "grid gap-5 sm:grid-cols-2 xl:grid-cols-3";

export function GearGridSkeleton() {
  return (
    <div role="status" className={GRID}>
      <span className="sr-only">Loading gear</span>
      {Array.from({ length: 6 }, (_, index) => (
        <GearCardSkeleton key={index} />
      ))}
    </div>
  );
}

export function GearBrowser() {
  // The URL is the single source of truth, so results can be shared and bookmarked.
  const search = parseGearSearch(useSearchParams());
  const [filtersOpen, setFiltersOpen] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  const filters = toApiFilters(search);
  const { data, error, isPending, isError, isPlaceholderData, refetch } = useQuery({
    queryKey: keys.gearList(filters),
    queryFn: () => api.gear.list(filters),
    // Keep the old cards on screen while new ones load, instead of flashing skeletons.
    placeholderData: keepPreviousData,
  });

  /** pushState updates useSearchParams without a round trip to the Next.js server. */
  const update = (change: FilterChange) => {
    const params = new URLSearchParams(window.location.search);
    // Any filter change starts again from the first page.
    for (const [key, value] of Object.entries({ page: undefined, ...change })) {
      if (value) params.set(key, value);
      else params.delete(key);
    }
    window.history.pushState(null, "", `/gear${params.size ? `?${params}` : ""}`);
  };
  const clear = () => window.history.pushState(null, "", "/gear");

  return (
    <div ref={top} className="grid scroll-mt-20 gap-x-10 gap-y-6 lg:grid-cols-[17rem_1fr]">
      <div>
        <Button
          variant="outline"
          className="w-full lg:hidden"
          aria-expanded={filtersOpen}
          aria-controls="gear-filters"
          onClick={() => setFiltersOpen((open) => !open)}
        >
          <SlidersHorizontal aria-hidden className="size-4" />
          {filtersOpen ? "Hide filters" : "Show filters"}
        </Button>
        <aside id="gear-filters" aria-label="Filters" className={cn("mt-5 lg:mt-0 lg:block", !filtersOpen && "hidden")}>
          <GearFilters search={search} onChange={update} onClear={clear} />
        </aside>
      </div>

      <div className="min-w-0">
        <div className="mb-5 grid gap-4 sm:grid-cols-[1fr_13rem]">
          <DebouncedField
            label="Search"
            type="search"
            placeholder="Tent, bike, kayak…"
            value={search.search}
            onCommit={(value) => update({ search: value })}
          />
          <SelectField
            label="Sort by"
            value={search.sort}
            onChange={(event) => update({ sort: event.target.value === "newest" ? undefined : event.target.value })}
          >
            {Object.entries(SORTS).map(([key, { label }]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </SelectField>
        </div>

        <p aria-live="polite" className="mb-4 min-h-5 text-sm text-muted">
          {data && `${plural(data.meta.total, "item")} found`}
        </p>

        {isPending ? (
          <GearGridSkeleton />
        ) : isError ? (
          <ErrorState title="Gear didn't load" error={error} onRetry={() => void refetch()} />
        ) : data.data.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No gear matches"
            action={
              <Button variant="outline" onClick={clear}>
                Clear filters
              </Button>
            }
          >
            Try a wider price range or a different search.
          </EmptyState>
        ) : (
          <>
            <div aria-busy={isPlaceholderData} className={cn(GRID, "transition-opacity", isPlaceholderData && "opacity-50")}>
              {data.data.map((gear, index) => (
                <GearCard
                  key={gear.id}
                  gear={gear}
                  eager={index < 3}
                  query={toQuery({ from: search.from, to: search.to })}
                />
              ))}
            </div>
            <Pagination
              meta={data.meta}
              onPage={(page) => {
                update({ page: page > 1 ? String(page) : undefined });
                top.current?.scrollIntoView();
              }}
            />
          </>
        )}
      </div>
    </div>
  );
}
