import { Store } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { GearGallery } from "@/components/gear/gear-gallery";
import { GearReviews, RatingSummary } from "@/components/gear/gear-reviews";
import { GearSpecs } from "@/components/gear/gear-specs";
import { RentPanel } from "@/components/gear/rent-panel";
import { Skeleton } from "@/components/ui/feedback";
import { money } from "@/lib/format";
import { fetchGear } from "@/lib/server-data";

type Props = PageProps<"/gear/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  // If the API is down the page itself shows the error; the title can be generic.
  const gear = await fetchGear(id).catch(() => null);
  if (!gear) return { title: "Gear" };
  return { title: gear.name, description: gear.description.slice(0, 160) };
}

export default function GearDetailsPage({ params }: Props) {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6">
      <Suspense fallback={<DetailsSkeleton />}>
        <Details params={params} />
      </Suspense>
    </div>
  );
}

async function Details({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const gear = await fetchGear(id);
  if (!gear) notFound();

  return (
    <>
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-muted">
        <ol className="flex flex-wrap gap-2">
          <li>
            <Link href="/gear" className="hover:text-ink hover:underline">
              All gear
            </Link>
          </li>
          {gear.category && (
            <li className="before:mr-2 before:content-['/']">
              <Link href={`/gear?category=${gear.category.id}`} className="hover:text-ink hover:underline">
                {gear.category.name}
              </Link>
            </li>
          )}
        </ol>
      </nav>

      {/* On phones the order is photos, price and booking, then the details. */}
      <div className="grid gap-x-10 gap-y-8 lg:grid-cols-[minmax(0,1fr)_24rem] lg:grid-rows-[auto_1fr]">
        <GearGallery images={gear.images} name={gear.name} />

        <div className="flex min-w-0 flex-col gap-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <div className="flex flex-col items-start gap-2">
            {gear.brand && <p className="text-sm text-muted">{gear.brand}</p>}
            <h1 className="text-3xl break-words">{gear.name}</h1>
            <RatingSummary gearId={gear.id} />
            <p className="mt-2">
              <span className="text-2xl font-bold tabular-nums">{money(gear.pricePerDay)}</span>
              <span className="text-muted"> / day</span>
            </p>
          </div>
          <RentPanel gear={gear} />
          {gear.provider && (
            <section className="flex items-center gap-4 rounded-lg border border-line p-5">
              <Store aria-hidden className="size-6 shrink-0 text-pine" />
              <div className="min-w-0">
                <h2 className="text-sm font-medium text-muted">Rented out by</h2>
                <p className="font-semibold break-words">{gear.provider.name}</p>
              </div>
            </section>
          )}
        </div>

        <div className="flex min-w-0 flex-col gap-10">
          <section>
            <h2 className="mb-3 text-xl">About this gear</h2>
            <p className="max-w-prose break-words whitespace-pre-line">{gear.description}</p>
          </section>
          <GearSpecs specs={gear.specifications} />
          <GearReviews gearId={gear.id} />
        </div>
      </div>
    </>
  );
}

function DetailsSkeleton() {
  return (
    <div role="status">
      <span className="sr-only">Loading gear</span>
      <Skeleton className="mb-6 h-5 w-40" />
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <Skeleton className="aspect-4/3 w-full" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-9 w-4/5" />
          <Skeleton className="h-8 w-1/3" />
          <Skeleton className="h-[30rem] w-full" />
        </div>
      </div>
    </div>
  );
}
