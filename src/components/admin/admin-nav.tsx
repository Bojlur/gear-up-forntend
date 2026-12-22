"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/dashboard/admin", label: "Overview and users" },
  { href: "/dashboard/admin/gear", label: "Gear" },
  { href: "/dashboard/admin/orders", label: "Orders" },
  { href: "/dashboard/admin/categories", label: "Categories" },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="mb-10 overflow-x-auto border-b border-line">
      <ul className="flex gap-1">
        {LINKS.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={pathname === href ? "page" : undefined}
              className={cn(
                "block border-b-2 px-3 py-3 text-sm font-medium whitespace-nowrap -outline-offset-2",
                pathname === href ? "border-pine text-pine" : "border-transparent text-muted hover:text-ink",
              )}
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
