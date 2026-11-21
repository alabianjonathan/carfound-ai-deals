const BLOCKED_COUNTRIES = new Set(["CN", "HK", "SG"]);

export function geoBlockResponse(request: Request): Response | undefined {
  const country =
    request.headers.get("cf-ipcountry") ??
    (request as Request & { cf?: { country?: string } }).cf?.country;
  if (!country || !BLOCKED_COUNTRIES.has(country.toUpperCase())) return;
  return new Response("Access denied in your region.", {
    status: 403,
    headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" },
  });
}