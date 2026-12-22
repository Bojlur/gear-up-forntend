import Link from "next/link";
import { Logo } from "./logo";

const LINKS = [
  { href: "/gear", label: "Browse gear" },
  { href: "/auth/register", label: "Create an account" },
  { href: "/auth/login", label: "Log in" },
];

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div>
          <Logo />
          <p className="mt-2 text-sm text-muted">Rent sports and outdoor gear from local providers.</p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          {LINKS.map(({ href, label }) => (
            <Link key={href} href={href} className="py-1 text-muted hover:text-ink hover:underline">
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
