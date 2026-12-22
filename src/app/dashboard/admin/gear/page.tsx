import type { Metadata } from "next";
import { Suspense } from "react";
import { GearTable } from "@/components/admin/gear-table";
import { TableSkeleton } from "@/components/ui/feedback";

export const metadata: Metadata = { title: "All gear" };

export default function AdminGearPage() {
  return (
    <>
      <h1 className="mb-8 text-3xl sm:text-4xl">All gear</h1>
      <Suspense fallback={<TableSkeleton />}>
        <GearTable />
      </Suspense>
    </>
  );
}
