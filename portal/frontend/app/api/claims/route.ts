import { fetchClaimsApi } from "../../../lib/claims-api";

async function proxyClaims(request: Request, init: RequestInit = {}) {
  try {
    const response = await fetchClaimsApi("claims", new URL(request.url).search, {
      ...init,
      signal: request.signal,
    });
    return new Response(response.body, {
      status: response.status,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ detail: "Serviço de sinistros temporariamente indisponível." }, { status: 503 });
  }
}

export async function GET(request: Request) {
  return proxyClaims(request);
}

export async function POST(request: Request) {
  return proxyClaims(request, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Idempotency-Key": request.headers.get("Idempotency-Key") ?? "",
    },
    body: await request.text(),
  });
}
