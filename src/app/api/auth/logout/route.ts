import { cookies } from "next/headers";
import { callBackend } from "@/lib/auth/backend";
import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/lib/auth/token";

export async function POST() {
  const jar = await cookies();
  await callBackend("/auth/logout", { method: "POST" });
  jar.delete(ACCESS_COOKIE);
  jar.delete(REFRESH_COOKIE);
  return Response.json({ success: true, message: "Logged out", data: null });
}
