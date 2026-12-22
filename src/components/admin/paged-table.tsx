"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { ErrorState, TableSkeleton } from "@/components/ui/feedback";
import { Pagination } from "@/components/ui/pagination";
import { Table } from "@/components/ui/table";
import type { Paginated } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Loading, error, empty and page controls for one server-paginated admin list. */
export function PagedTable<T>({
  query,
  label,
  columns,
  empty,
  onPage,
  children,
}: {
  query: UseQueryResult<Paginated<T>>;
  label: string;
  columns: string[];
  empty: string;
  onPage: (page: number) => void;
  children: (item: T) => ReactNode;
}) {
  const { data, error, isPending, isError, isPlaceholderData, refetch } = query;
  if (isPending) return <TableSkeleton />;
  if (isError) return <ErrorState error={error} onRetry={() => void refetch()} />;
  return (
    <>
      <p aria-live="polite" className="mb-3 text-sm text-muted">
        {data.meta.total.toLocaleString("en-US")} {data.meta.total === 1 ? "result" : "results"}
      </p>
      {data.data.length === 0 ? (
        <p className="rounded-lg border border-dashed border-control p-8 text-center text-muted">{empty}</p>
      ) : (
        <div aria-busy={isPlaceholderData} className={cn("transition-opacity", isPlaceholderData && "opacity-50")}>
          <Table label={label} columns={columns}>
            {data.data.map(children)}
          </Table>
        </div>
      )}
      <Pagination meta={data.meta} onPage={onPage} />
    </>
  );
}
