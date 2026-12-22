import { callBackend, readJson } from "@/lib/auth/backend";

export async function POST(request: Request) {
  const response = await callBackend("/auth/register", { method: "POST", body: await request.text() });
  return Response.json(await readJson(response), { status: response.status });
}
