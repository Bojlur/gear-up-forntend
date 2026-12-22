import { cookies } from "next/headers";
import { callBackend, readJson } from "@/lib/auth/backend";
import { ACCESS_COOKIE, REFRESH_COOKIE, accessCookie, refreshCookie } from "@/lib/auth/token";
import type { ApiEnvelope, User } from "@/lib/types";

type LoginBody = ApiEnvelope<{ accessToken: string; refreshToken: string; user: User }>;

export async function POST(request: Request) {
  const response = await callBackend("/auth/login", { method: "POST", body: await request.text() });
  const body = (await readJson(response)) as LoginBody | null;

  if (!response.ok || !body?.data) {
    return Response.json(body, { status: response.ok ? 502 : response.status });
  }

  const { accessToken, refreshToken, user } = body.data;
  const jar = await cookies();
  jar.set(ACCESS_COOKIE, accessToken, accessCookie);
  jar.set(REFRESH_COOKIE, refreshToken, refreshCookie);

  // Tokens stay in httpOnly cookies and are never handed to client JavaScript.
  return Response.json({ success: true, message: body.message, data: user });
}
