"use client";

import { LogOut, Menu, ShoppingBag, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Button, ButtonLink, buttonClass } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/feedback";
import { useLogout, useSession } from "@/hooks/use-session";
import { HOME_BY_ROLE } from "@/lib/auth/token";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useRentalBag } from "@/store/rental-bag";
import { Logo } from "./logo";
import { ThemeToggle } from "./theme-toggle";

interface NavLink {
  href: string;
  label: string;
}

const BROWSE: NavLink = { href: "/gear", label: "Browse gear" };

/** The navbar changes with the logged-in user's role. */
const LINKS_BY_ROLE: Record<Role, NavLink[]> = {
  CUSTOMER: [BROWSE, { href: HOME_BY_ROLE.CUSTOMER, label: "My rentals" }],
  PROVIDER: [
    BROWSE,
    { href: HOME_BY_ROLE.PROVIDER, label: "Inventory" },
    { href: "/dashboard/provider/orders", label: "Orders" },
  ],
  ADMIN: [BROWSE, { href: HOME_BY_ROLE.ADMIN, label: "Admin" }],
};

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const { data: user, isPending } = useSession();
  const logout = useLogout();
  const bagCount = useRentalBag((state) => state.items.length);

  // The bag lives in localStorage, which only exists in the browser.
  useEffect(() => {
    void useRentalBag.persist.rehydrate();
  }, []);

  const links = user ? LINKS_BY_ROLE[user.role] : [BROWSE];
  // Highlight only the most specific match: /orders, not also its parent.
  const current = links
    .filter(({ href }) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
  const closeMenu = () => setMenuOpen(false);
  const canRent = !user || user.role === "CUSTOMER";

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:px-6">
        <Logo className="mr-4" />

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={current === href ? "page" : undefined}
              className={cn(
                "rounded-md px-3 py-2 text-sm font-medium hover:bg-sunken",
                current === href ? "text-pine" : "text-muted hover:text-ink",
              )}
            >
              {label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />

          {canRent && (
            <Link
              href="/checkout"
              aria-label={`Rental bag, ${bagCount} ${bagCount === 1 ? "item" : "items"}`}
              className={buttonClass({ variant: "ghost", size: "icon" }, "relative")}
            >
              <ShoppingBag aria-hidden className="size-5" />
              {bagCount > 0 && (
                <span className="absolute top-0.5 right-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-blaze px-1 text-[0.6875rem] leading-none font-bold text-on-blaze">
                  {bagCount}
                </span>
              )}
            </Link>
          )}

          <div className="ml-2 hidden items-center gap-2 md:flex">
            {isPending ? (
              <Skeleton className="h-9 w-40" />
            ) : user ? (
              <>
                <span className="max-w-40 truncate text-sm font-medium" title={user.email}>
                  {user.name}
                </span>
                <Button variant="outline" size="sm" loading={logout.isPending} onClick={() => logout.mutate()}>
                  Log out
                </Button>
              </>
            ) : (
              <>
                <ButtonLink href="/auth/login" variant="ghost" size="sm">
                  Log in
                </ButtonLink>
                <ButtonLink href="/auth/register" size="sm">
                  Sign up
                </ButtonLink>
              </>
            )}
          </div>

          <button
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen((open) => !open)}
            className={buttonClass({ variant: "ghost", size: "icon" }, "md:hidden")}
          >
            {menuOpen ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div id="mobile-menu" className="border-t border-line px-4 py-4 md:hidden">
          <nav aria-label="Mobile" className="flex flex-col">
            {links.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                onClick={closeMenu}
                aria-current={current === href ? "page" : undefined}
                className={cn("rounded-md px-3 py-3 font-medium hover:bg-sunken", current === href && "text-pine")}
              >
                {label}
              </Link>
            ))}
          </nav>
          <div className="mt-3 border-t border-line pt-4">
            {user ? (
              <div className="flex items-center justify-between gap-4 px-3">
                <span className="min-w-0 truncate text-sm">{user.name}</span>
                <Button variant="outline" size="sm" loading={logout.isPending} onClick={() => logout.mutate()}>
                  <LogOut aria-hidden className="size-4" /> Log out
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <ButtonLink href="/auth/login" variant="outline" onClick={closeMenu}>
                  Log in
                </ButtonLink>
                <ButtonLink href="/auth/register" onClick={closeMenu}>
                  Sign up
                </ButtonLink>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
