import { revalidateTag } from "next/cache";

import { getApiBaseUrl } from "@/lib/api-url";

// Called by the admin panel right after a product or category changes, so customers see the
// new price, photos and stock status straight away instead of after the cache expires.
export async function POST(request: Request) {
  const authorization = request.headers.get("authorization") ?? "";
  if (!authorization.startsWith("Bearer ")) return Response.json({ error: "Admin sign-in required." }, { status: 401 });

  // Only a signed-in admin may clear the cache: the API checks the token and the admin role.
  const check = await fetch(`${getApiBaseUrl()}/api/admin/summary`, { headers: { Authorization: authorization }, cache: "no-store" }).catch(() => null);
  if (!check) return Response.json({ error: "Could not reach the API." }, { status: 502 });
  if (check.status === 401 || check.status === 403) return Response.json({ error: "Admin sign-in required." }, { status: 403 });

  revalidateTag("catalog", { expire: 0 });
  return Response.json({ ok: true });
}
