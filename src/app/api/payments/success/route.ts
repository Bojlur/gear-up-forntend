import type { NextRequest } from "next/server";

/**
 * The backend builds Stripe's return URLs as `${APP_URL}/api/payments/success`
 * and `/cancel`. With APP_URL pointing at this app, Stripe lands here and the
 * customer is passed on to the real page.
 */
export function GET(request: NextRequest) {
  const sessionId = request.nextUrl.searchParams.get("session_id") ?? "";
  return Response.redirect(new URL(`/payment/success?session_id=${encodeURIComponent(sessionId)}`, request.url), 303);
}
