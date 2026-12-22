import { cn } from "@/lib/utils";

/** Pass an entry of RENTAL_STATUS, PAYMENT_STATUS or USER_STATUS. */
export function StatusBadge({ status }: { status: { label: string; className: string } }) {
  return (
    <span className={cn("inline-flex rounded px-2 py-0.5 text-xs font-semibold whitespace-nowrap", status.className)}>
      {status.label}
    </span>
  );
}
