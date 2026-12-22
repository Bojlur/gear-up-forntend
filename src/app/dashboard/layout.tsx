import { Suspense } from "react";
import { DeniedNotice } from "@/components/dashboard/denied-notice";

export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <>
      <Suspense>
        <DeniedNotice />
      </Suspense>
      {children}
    </>
  );
}
