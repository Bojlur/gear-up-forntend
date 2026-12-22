import { Check } from "lucide-react";
import { RENTAL_FLOW, RENTAL_STATUS } from "@/lib/order-status";
import type { RentalStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

export function OrderTimeline({ status }: { status: RentalStatus }) {
  if (status === "CANCELLED") return null;
  const reached = RENTAL_FLOW.indexOf(status);
  return (
    <ol aria-label="Order progress" className="flex flex-col gap-4 sm:flex-row sm:gap-2">
      {RENTAL_FLOW.map((step, index) => {
        const done = index <= reached;
        return (
          <li
            key={step}
            aria-current={index === reached ? "step" : undefined}
            className={cn(
              "flex flex-1 items-center gap-2 text-sm sm:border-t-4 sm:pt-3",
              done ? "font-semibold sm:border-pine" : "text-muted sm:border-line",
            )}
          >
            <span
              aria-hidden
              className={cn(
                "grid size-5 shrink-0 place-items-center rounded-full border",
                done ? "border-pine bg-pine text-on-pine" : "border-control",
              )}
            >
              {done && <Check className="size-3" strokeWidth={3} />}
            </span>
            {RENTAL_STATUS[step].label}
          </li>
        );
      })}
    </ol>
  );
}
