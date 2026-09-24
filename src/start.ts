import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { attachSupabaseAuth } from "@/integrations/supabase/auth-attacher";

const errorMiddleware = createMiddleware().server(async ({ next }) => {
  try {
    return await next();
  } catch (error) {
    if (error != null && typeof error === "object" && "statusCode" in error) {
      throw error;
    }
    console.error(error);
    return new Response(renderErrorPage(), {
      status: 500,
      headers: { "content-type": "text/html; charset=utf-8" },
    });
  }
});

// Start installs this automatically when src/start.ts is absent; defining the
// file opts out, so re-add it explicitly to keep server functions protected
// from cross-site requests.
const csrfMiddleware = createCsrfMiddleware({
  filter: (ctx) => ctx.handlerType === "serverFn",
});

// Geo-block: reject visitors from regions we don't serve (bot/spam traffic).
// Cloudflare sets the cf-ipcountry header on every request at the edge.
const BLOCKED_COUNTRIES = new Set(["CN", "HK"]);
const geoBlockMiddleware = createMiddleware().server(async ({ next, request }) => {
  const country =
    request.headers.get("cf-ipcountry") ??
    (request as unknown as { cf?: { country?: string } }).cf?.country;
  if (country && BLOCKED_COUNTRIES.has(country.toUpperCase())) {
    return new Response("Access denied in your region.", {
      status: 403,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
  return next();
});

export const startInstance = createStart(() => ({
  functionMiddleware: [attachSupabaseAuth],
  requestMiddleware: [geoBlockMiddleware, errorMiddleware, csrfMiddleware],
}));
