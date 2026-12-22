import type { Metadata } from "next";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <section className="mx-auto flex w-full max-w-xl flex-1 flex-col items-start justify-center gap-5 px-4 py-20">
      <p className="text-sm font-semibold text-blaze">404</p>
      <h1 className="text-4xl">You&apos;ve gone off the trail</h1>
      <p className="text-muted">This page doesn&apos;t exist, or the listing has been removed.</p>
      <div className="flex flex-wrap gap-3">
        <ButtonLink href="/gear">Browse gear</ButtonLink>
        <ButtonLink href="/" variant="outline">
          Go to homepage
        </ButtonLink>
      </div>
    </section>
  );
}
