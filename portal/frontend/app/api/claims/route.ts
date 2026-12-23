import { fetchClaimsApi } from "../../../lib/claims-api";

export async function GET(request: Request) {
  try {
    const response = await fetchClaimsApi("claims", new URL(request.url).search, request.signal);
    return new Response(response.body, {
      status: response.status,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ detail: "Consulta temporariamente indisponível." }, { status: 503 });
  }
}
