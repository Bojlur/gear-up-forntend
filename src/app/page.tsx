import { ButtonLink } from "@/components/ui/button";

// Temporary: step 3 replaces this with the hero, categories and featured gear.
export default function HomePage() {
  return (
    <section className="mx-auto flex w-full max-w-7xl flex-col items-start gap-6 px-4 py-20 sm:px-6 sm:py-28">
      <h1 className="max-w-2xl text-4xl sm:text-6xl">Rent the gear. Keep the adventure.</h1>
      <p className="max-w-xl text-lg text-muted">Tents, bikes and outdoor kit by the day, from local providers.</p>
      <ButtonLink href="/gear" variant="accent" size="lg">
        Browse gear
      </ButtonLink>
    </section>
  );
}
