import type { Metadata } from "next";
import { Suspense } from "react";
import { ProviderOrders } from "@/components/provider/provider-orders";
import { TableSkeleton } from "@/components/ui/feedback";

export const metadata: Metadata = { title: "Incoming orders" };

export default function ProviderOrdersPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="mb-8 text-3xl sm:text-4xl">Incoming orders</h1>
      <Suspense fallback={<TableSkeleton />}>
        <ProviderOrders />
      </Suspense>
    </div>
  );
}
