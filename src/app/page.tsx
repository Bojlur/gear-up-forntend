import { Search } from "lucide-react";
import Form from "next/form";
import { Suspense } from "react";
import { Contours } from "@/components/home/contours";
import { HomeGear, HomeGearSkeleton } from "@/components/home/home-gear";
import { Button, ButtonLink } from "@/components/ui/button";

const STEPS = [
  { title: "Pick your dates", text: "Choose the gear, how many you need and the days you want it." },
  { title: "Pay once it's confirmed", text: "The provider checks your dates first. Then you pay securely through Stripe." },
  { title: "Collect, use, return", text: "Pick it up, enjoy your trip, hand it back and leave a review." },
];

export default function HomePage() {
  return (
    <>
      <section className="relative overflow-hidden border-b border-line bg-surface">
        <Contours className="absolute inset-y-0 right-0 h-full w-full mask-l-from-40% mask-l-to-85% text-pine opacity-15 md:w-1/2 md:opacity-50" />
        <div className="relative mx-auto w-full max-w-7xl px-4 py-20 sm:px-6 sm:py-28">
          <h1 className="max-w-2xl text-4xl sm:text-6xl">Rent the gear. Keep the adventure.</h1>
          <p className="mt-5 max-w-lg text-lg text-muted">Tents, bikes and outdoor kit by the day, from local providers.</p>
          <Form action="/gear" role="search" className="mt-8 flex max-w-xl gap-2">
            <input
              name="search"
              type="search"
              aria-label="Search gear"
              placeholder="What do you need?"
              className="h-12 min-w-0 flex-1 rounded-md border border-control bg-canvas px-4 text-base placeholder:text-muted"
            />
            <Button type="submit" variant="accent" size="lg">
              <Search aria-hidden className="size-5" /> Search
            </Button>
          </Form>
        </div>
      </section>

      <div className="mx-auto flex w-full max-w-7xl flex-col gap-20 px-4 py-16 sm:px-6">
        <Suspense fallback={<HomeGearSkeleton />}>
          <HomeGear />
        </Suspense>

        <section>
          <h2 className="mb-6 text-2xl">How renting works</h2>
          <ol className="grid gap-8 md:grid-cols-3">
            {STEPS.map(({ title, text }, index) => (
              <li key={title} className="border-t-2 border-pine pt-4">
                <h3 className="font-semibold">
                  {index + 1}. {title}
                </h3>
                <p className="mt-1 text-muted">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="flex flex-col items-start justify-between gap-6 rounded-lg bg-sunken p-8 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl">Own gear that sits idle?</h2>
            <p className="mt-2 max-w-lg text-muted">List it on GearUp, approve each booking and earn when it&apos;s out.</p>
          </div>
          <ButtonLink href="/auth/register?role=PROVIDER" size="lg">
            List your gear
          </ButtonLink>
        </section>
      </div>
    </>
  );
}
