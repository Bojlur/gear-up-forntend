import type { Role } from "../types";

export const ACCESS_COOKIE = "gearup_access";
export const REFRESH_COOKIE = "gearup_refresh";

export interface Session {
  userId: string;
  name: string;
  email: string;
  role: Role;
}

const ROLES: Role[] = ["CUSTOMER", "PROVIDER", "ADMIN"];

/**
 * Reads the JWT payload without verifying the signature. This only decides which
 * UI to show; the backend verifies the token and the role on every request.
 */
export function readSession(token: string | undefined): Session | null {
  if (!token) return null;
  try {
    const part = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const bytes = Uint8Array.from(atob(part), (char) => char.charCodeAt(0));
    const claims = JSON.parse(new TextDecoder().decode(bytes));
    if (!claims.userId || !ROLES.includes(claims.role)) return null;
    if (typeof claims.exp === "number" && claims.exp * 1000 <= Date.now()) return null;
    return { userId: claims.userId, name: claims.name ?? "", email: claims.email ?? "", role: claims.role };
  } catch {
    return null;
  }
}

const base = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  // "lax" still sends the cookie on the top-level redirect back from Stripe.
  sameSite: "lax" as const,
  path: "/",
};

export const accessCookie = { ...base, maxAge: 60 * 60 * 24 };
export const refreshCookie = { ...base, maxAge: 60 * 60 * 24 * 7 };

export const HOME_BY_ROLE: Record<Role, string> = {
  CUSTOMER: "/dashboard/customer",
  PROVIDER: "/dashboard/provider",
  ADMIN: "/dashboard/admin",
};
