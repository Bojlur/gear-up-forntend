import Link from "next/link";
import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("inline-flex items-center gap-2 text-lg font-extrabold tracking-tight", className)}>
      <svg aria-hidden viewBox="0 0 24 24" className="size-7">
        <path d="M2 20 9.5 5l4 8 2-3.5L22 20Z" className="fill-pine" />
        <path d="M9.5 5 7 10l2.5 1.5L12 10Z" className="fill-blaze" />
      </svg>
      GearUp
    </Link>
  );
}
