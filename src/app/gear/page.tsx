import { HydrationBoundary, QueryClient, dehydrate } from "@tanstack/react-query";
import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { GearBrowser, GearGridSkeleton } from "@/components/gear/gear-browser";
import { parseGearSearch, toApiFilters } from "@/lib/gear-filters";
import { keys } from "@/lib/query-keys";
import { fetchCategories, fetchGearPage } from "@/lib/server-data";

export const metadata: Metadata = { title: "Browse gear", description: "Search and filter gear you can rent by the day." };

type SearchParams = PageProps<"/gear">["searchParams"];

export default function GearPage({ searchParams }: PageProps<"/gear">) {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6">
      <h1 className="mb-8 text-3xl sm:text-4xl">Browse gear</h1>
      <Suspense
        fallback={
          <div className="lg:pl-[19.5rem]">
            <GearGridSkeleton />
          </div>
        }
      >
        <PrefetchedBrowser searchParams={searchParams} />
      </Suspense>
    </section>
  );
}

/**
 * Loads the first results on the server so they arrive with the HTML. After
 * that TanStack Query takes over in the browser under the same query keys.
 * A failed prefetch is skipped, and the browser retries and shows the error.
 */
async function PrefetchedBrowser({ searchParams }: { searchParams: SearchParams }) {
  // TanStack Query stamps results with Date.now(), which is only allowed at request time.
  await connection();
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(await searchParams)) {
    if (typeof value === "string") params.set(key, value);
  }
  const filters = toApiFilters(parseGearSearch(params));

  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await Promise.all([
    client.prefetchQuery({ queryKey: keys.gearList(filters), queryFn: () => fetchGearPage(filters) }),
    client.prefetchQuery({ queryKey: keys.categories, queryFn: fetchCategories }),
  ]);

  return (
    <HydrationBoundary state={dehydrate(client)}>
      <GearBrowser />
    </HydrationBoundary>
  );
}
