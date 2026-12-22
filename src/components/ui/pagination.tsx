"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { PageMeta } from "@/lib/types";
import { Button } from "./button";

export function Pagination({ meta, onPage }: { meta: PageMeta | undefined; onPage: (page: number) => void }) {
  if (!meta || meta.totalPage <= 1) return null;
  return (
    <nav aria-label="Pagination" className="flex items-center justify-between gap-4 pt-6">
      <Button variant="outline" size="sm" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>
        <ChevronLeft aria-hidden className="size-4" /> Previous
      </Button>
      <p className="text-sm text-muted tabular-nums">
        Page {meta.page} of {meta.totalPage}
      </p>
      <Button variant="outline" size="sm" disabled={meta.page >= meta.totalPage} onClick={() => onPage(meta.page + 1)}>
        Next <ChevronRight aria-hidden className="size-4" />
      </Button>
    </nav>
  );
}
