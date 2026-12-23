type Endpoint = "claims" | "dashboard";

export function fetchClaimsApi(endpoint: Endpoint, query = "", init: RequestInit = {}) {
  const baseUrl = process.env.CLAIMS_API_URL ?? "http://127.0.0.1:8000";
  const url = new URL(`/${endpoint}`, baseUrl);
  url.search = query;
  const timeout = AbortSignal.timeout(5000);

  return fetch(url, {
    ...init,
    cache: "no-store",
    signal: init.signal ? AbortSignal.any([timeout, init.signal]) : timeout,
  });
}

export async function readClaimsApi<T>(endpoint: Endpoint): Promise<T> {
  const response = await fetchClaimsApi(endpoint);
  if (!response.ok) {
    throw new Error(`Claims API returned HTTP ${response.status} for ${endpoint}`);
  }

  return response.json();
}
