"use client";

import { Stat } from "@/components/dashboard/stat";
import { ErrorState } from "@/components/ui/feedback";
import { usePlatformTotals } from "@/hooks/use-admin";

export function PlatformOverview() {
  const { data, error, isError, refetch } = usePlatformTotals();
  if (isError) return <ErrorState title="Totals didn't load" error={error} onRetry={() => void refetch()} />;
  return (
    <dl className="grid gap-4 sm:grid-cols-3">
      <Stat label="Users" value={data?.users} note={data && `${data.suspended} suspended`} />
      <Stat label="Active gear" value={data?.listed} note={data && `${data.gear} including hidden listings`} />
      <Stat label="Rentals" value={data?.rentals} note={data && `${data.out} out with customers now`} />
    </dl>
  );
}
