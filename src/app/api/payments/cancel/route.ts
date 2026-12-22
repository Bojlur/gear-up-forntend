import type { NextRequest } from "next/server";

/** See ../success/route.ts for why this hop exists. */
export function GET(request: NextRequest) {
  const orderId = request.nextUrl.searchParams.get("rentalOrderId") ?? "";
  return Response.redirect(new URL(`/payment/cancel?rentalOrderId=${encodeURIComponent(orderId)}`, request.url), 303);
}
