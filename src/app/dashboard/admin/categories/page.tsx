import type { Metadata } from "next";
import { Suspense } from "react";
import { Categories } from "@/components/admin/categories";
import { TableSkeleton } from "@/components/ui/feedback";

export const metadata: Metadata = { title: "Categories" };

export default function AdminCategoriesPage() {
  return (
    <>
      <h1 className="mb-8 text-3xl sm:text-4xl">Categories</h1>
      <Suspense fallback={<TableSkeleton />}>
        <Categories />
      </Suspense>
    </>
  );
}
