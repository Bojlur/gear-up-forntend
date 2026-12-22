import { NextResponse, type NextRequest } from "next/server";
import { refreshAccessToken } from "@/lib/auth/backend";
import { ACCESS_COOKIE, HOME_BY_ROLE, REFRESH_COOKIE, accessCookie, readSession } from "@/lib/auth/token";
import type { Role } from "@/lib/types";

// Next.js 16 renamed the `middleware` file convention to `proxy`. Same job:
// this runs before every matched route and enforces login and role access.

const ROLE_AREAS: [prefix: string, role: Role][] = [
  ["/dashboard/customer", "CUSTOMER"],
  ["/dashboard/provider", "PROVIDER"],
  ["/dashboard/admin", "ADMIN"],
  ["/checkout", "CUSTOMER"],
  ["/payment", "CUSTOMER"],
];

const within = (pathname: string, prefix: string) => pathname === prefix || pathname.startsWith(`${prefix}/`);

export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const isAuthPage = within(pathname, "/auth");

  let session = readSession(request.cookies.get(ACCESS_COOKIE)?.value);
  let refreshed: string | null = null;

  if (!session) {
    refreshed = await refreshAccessToken(request.cookies.get(REFRESH_COOKIE)?.value);
    session = readSession(refreshed ?? undefined);
  }

  const finish = (response: NextResponse) => {
    if (refreshed && session) response.cookies.set(ACCESS_COOKIE, refreshed, accessCookie);
    return response;
  };
  const redirect = (path: string) => finish(NextResponse.redirect(new URL(path, request.url)));

  if (!session) {
    if (isAuthPage) return NextResponse.next();
    return redirect(`/auth/login?next=${encodeURIComponent(pathname + search)}`);
  }

  const home = HOME_BY_ROLE[session.role];
  if (isAuthPage || pathname === "/dashboard") return redirect(home);

  const area = ROLE_AREAS.find(([prefix]) => within(pathname, prefix));
  if (area && area[1] !== session.role) return redirect(`${home}?denied=1`);

  if (refreshed) request.cookies.set(ACCESS_COOKIE, refreshed);
  return finish(NextResponse.next({ request: { headers: request.headers } }));
}

export const config = {
  matcher: ["/dashboard/:path*", "/checkout/:path*", "/payment/:path*", "/auth/:path*"],
};
