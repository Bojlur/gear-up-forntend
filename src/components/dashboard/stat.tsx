import { Skeleton } from "@/components/ui/feedback";

/** One headline number. Pass undefined while it loads. */
export function Stat({ label, value, note }: { label: string; value: number | undefined; note?: string }) {
  return (
    <div className="rounded-lg border border-line bg-surface p-5">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1">
        {value === undefined ? (
          <Skeleton className="h-9 w-14" />
        ) : (
          <span className="text-3xl font-bold tabular-nums">{value.toLocaleString("en-US")}</span>
        )}
        {note && <span className="mt-1 block text-sm text-muted">{note}</span>}
      </dd>
    </div>
  );
}
