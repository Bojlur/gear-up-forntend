import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { callBackend, readJson, refreshAccessToken } from "@/lib/auth/backend";
import { ACCESS_COOKIE, REFRESH_COOKIE, accessCookie } from "@/lib/auth/token";

/**
 * Same-origin gateway to the Express API. It attaches the JWT from the httpOnly
 * cookie, and on a 401 refreshes the access token once and replays the request.
 */
async function handle(request: NextRequest, ctx: RouteContext<"/api/backend/[...path]">) {
  const { path } = await ctx.params;

  // Login and refresh return raw tokens, so they are only reachable through /api/auth/*.
  if (path.includes("..") || (path[0] === "auth" && path[1] !== "me")) {
    return Response.json({ success: false, message: "Route not found" }, { status: 404 });
  }

  const target = `/${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`;
  const body = request.method === "GET" || request.method === "DELETE" ? undefined : await request.text();
  const jar = await cookies();
  const hadSession = jar.has(ACCESS_COOKIE) || jar.has(REFRESH_COOKIE);

  // A guest asking "who am I?" is normal, not an error, and needs no backend call.
  if (!hadSession && path[0] === "auth") {
    return Response.json({ success: true, message: "Not logged in", data: null });
  }

  const send = (token?: string) => callBackend(target, { method: request.method, body, token });

  let response = await send(jar.get(ACCESS_COOKIE)?.value);

  if (response.status === 401) {
    const fresh = await refreshAccessToken(jar.get(REFRESH_COOKIE)?.value);
    if (fresh) {
      jar.set(ACCESS_COOKIE, fresh, accessCookie);
      response = await send(fresh);
    }
    // Only clear cookies this request actually sent. Otherwise a slow guest
    // request finishing after a login would wipe the new session.
    if (response.status === 401 && hadSession) {
      jar.delete(ACCESS_COOKIE);
      jar.delete(REFRESH_COOKIE);
    }
  }

  // Every role may read its own profile, so a 403 there means the account was
  // suspended. End the session, or proxy.ts would keep treating it as logged in.
  if (response.status === 403 && path[0] === "auth") {
    jar.delete(ACCESS_COOKIE);
    jar.delete(REFRESH_COOKIE);
  }

  return Response.json(await readJson(response), { status: response.status });
}

export { handle as GET, handle as POST, handle as PUT, handle as PATCH, handle as DELETE };
