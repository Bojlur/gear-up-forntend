import type { Metadata } from "next";
import { Suspense } from "react";
import { PlatformOverview } from "@/components/admin/overview";
import { UsersTable } from "@/components/admin/users-table";
import { TableSkeleton } from "@/components/ui/feedback";

export const metadata: Metadata = { title: "Admin" };

export default function AdminPage() {
  return (
    <>
      <h1 className="mb-8 text-3xl sm:text-4xl">Admin dashboard</h1>
      <Suspense fallback={<TableSkeleton />}>
        <div className="flex flex-col gap-12">
          <PlatformOverview />
          <UsersTable />
        </div>
      </Suspense>
    </>
  );
}
