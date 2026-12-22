import { Suspense } from "react";
import { AdminNav } from "@/components/admin/admin-nav";

export default function AdminLayout({ children }: LayoutProps<"/dashboard/admin">) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
      <Suspense fallback={<div className="mb-10 h-[2.875rem] border-b border-line" />}>
        <AdminNav />
      </Suspense>
      {children}
    </div>
  );
}
