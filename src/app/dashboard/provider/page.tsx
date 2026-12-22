import type { Metadata } from "next";
import { Suspense } from "react";
import { ProviderOverview } from "@/components/provider/inventory";
import { TableSkeleton } from "@/components/ui/feedback";

export const metadata: Metadata = { title: "Inventory" };

export default function ProviderPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="mb-8 text-3xl sm:text-4xl">Provider dashboard</h1>
      <Suspense fallback={<TableSkeleton />}>
        <ProviderOverview />
      </Suspense>
    </div>
  );
}
