import type { Metadata } from "next";
import { Suspense } from "react";
import { OrdersTable } from "@/components/admin/orders-table";
import { TableSkeleton } from "@/components/ui/feedback";

export const metadata: Metadata = { title: "All orders" };

export default function AdminOrdersPage() {
  return (
    <>
      <h1 className="mb-8 text-3xl sm:text-4xl">All orders</h1>
      <Suspense fallback={<TableSkeleton />}>
        <OrdersTable />
      </Suspense>
    </>
  );
}
