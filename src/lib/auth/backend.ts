import "server-only";
import { BACKEND_URL } from "../env";

const TIMEOUT_MS = 25_000;

/** Raw call to the Express API. Returns a 502 JSON response if it can't be reached. */
export async function callBackend(path: string, init: RequestInit & { token?: string } = {}) {
  const { token, headers, ...rest } = init;
  const merged = new Headers(headers);
  if (token) merged.set("authorization", `Bearer ${token}`);
  if (rest.body) merged.set("content-type", "application/json");

  try {
    return await fetch(`${BACKEND_URL}/api${path}`, {
      ...rest,
      headers: merged,
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    return Response.json({ success: false, message: "Backend unreachable" }, { status: 502 });
  }
}

export async function readJson(response: Response): Promise<unknown> {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

/** Exchanges the refresh token for a new access token, or null if it was rejected. */
export async function refreshAccessToken(refreshToken: string | undefined) {
  if (!refreshToken) return null;
  const response = await callBackend("/auth/refresh-token", {
    method: "POST",
    body: JSON.stringify({ refreshToken }),
  });
  if (!response.ok) return null;
  const body = (await readJson(response)) as { data?: { accessToken?: string } } | null;
  return body?.data?.accessToken ?? null;
}
