import type { Metadata } from "next";
import { Suspense } from "react";
import { NewGear } from "@/components/provider/gear-form";
import { TableSkeleton } from "@/components/ui/feedback";

export const metadata: Metadata = { title: "Add gear" };

export default function NewGearPage() {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
      <h1 className="mb-8 text-3xl sm:text-4xl">Add gear</h1>
      <Suspense fallback={<TableSkeleton />}>
        <NewGear />
      </Suspense>
    </div>
  );
}
