import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const tones = { good: "text-pine", bad: "text-danger", neutral: "text-muted" };

/** Shared layout of the payment outcome pages. */
export function PaymentResult({
  icon: Icon,
  tone,
  title,
  children,
  actions,
}: {
  icon: LucideIcon;
  tone: keyof typeof tones;
  title: string;
  children: ReactNode;
  actions: ReactNode;
}) {
  return (
    <div className="flex flex-col items-start gap-5">
      <Icon aria-hidden className={cn("size-12", tones[tone])} strokeWidth={1.5} />
      <h1 className="text-3xl sm:text-4xl">{title}</h1>
      <div className="text-muted">{children}</div>
      <div className="flex flex-wrap gap-3">{actions}</div>
    </div>
  );
}
