import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A table on wide screens. On phones each row becomes a card, with the column names as labels. */
export function Table({ columns, label, children }: { columns: string[]; label: string; children: ReactNode }) {
  return (
    <table aria-label={label} className="block w-full text-left text-sm lg:table lg:rounded-lg lg:border lg:border-line lg:bg-surface">
      <thead className="hidden border-b border-line text-muted lg:table-header-group">
        <tr>
          {columns.map((column) => (
            <th key={column} scope="col" className="px-4 py-3 font-medium">
              {column}
            </th>
          ))}
        </tr>
      </thead>
      <tbody className="flex flex-col gap-4 lg:table-row-group">{children}</tbody>
    </table>
  );
}

export function Row({ className, ...props }: ComponentProps<"tr">) {
  return (
    <tr
      className={cn("flex flex-col gap-3 rounded-lg border border-line bg-surface p-4 lg:table-row lg:rounded-none lg:border-0 lg:border-b lg:p-0 lg:last:border-b-0", className)}
      {...props}
    />
  );
}

/** `label` repeats the column name on phones. Leave it out where the content explains itself. */
export function Cell({ label, className, children, ...props }: ComponentProps<"td"> & { label?: string }) {
  return (
    <td
      className={cn("lg:table-cell lg:px-4 lg:py-3 lg:align-middle", label && "flex items-center justify-between gap-4", className)}
      {...props}
    >
      {label && <span className="text-muted lg:hidden">{label}</span>}
      {children}
    </td>
  );
}
