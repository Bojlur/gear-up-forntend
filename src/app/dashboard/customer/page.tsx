import type { Metadata } from "next";
import { Suspense } from "react";
import { CustomerDashboard } from "@/components/dashboard/customer-dashboard";
import { TableSkeleton } from "@/components/ui/feedback";

export const metadata: Metadata = { title: "My rentals" };

export default function CustomerDashboardPage() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="mb-8 text-3xl sm:text-4xl">My rentals</h1>
      <Suspense fallback={<TableSkeleton rows={3} />}>
        <CustomerDashboard />
      </Suspense>
    </div>
  );
}
