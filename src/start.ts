import { createStart, createCsrfMiddleware, createMiddleware } from "@tanstack/react-start";

import { renderErrorPage } from "./lib/error-page";
import { geoBlockResponse } from "./lib/geo-block";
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
const geoBlockMiddleware = createMiddleware().server(async ({ next, request }) => {
  const blocked = geoBlockResponse(request);
  if (blocked) return blocked;
  return next();
});

// Bot protection: allow real browsers + good crawlers, block obvious scrapers,
// and rate-limit per IP (per edge isolate, best-effort). Nigerian visitors get
// a much higher allowance so shoppers are never throttled.
const GOOD_BOTS =
  /googlebot|google-inspectiontool|adsbot-google|mediapartners-google|googleother|bingbot|duckduckbot|yandexbot|applebot|facebookexternalhit|facebookcatalog|whatsapp|twitterbot|linkedinbot|telegrambot|slackbot|discordbot|pinterest|oai-searchbot|chatgpt-user|perplexitybot/i;
const BAD_BOTS =
  /python-requests|python-urllib|aiohttp|httpx|scrapy|go-http-client|java\/|okhttp|libwww|wget|curl\/|node-fetch|axios|headlesschrome|phantomjs|puppeteer|playwright|selenium|petalbot|bytespider|semrushbot|ahrefsbot|mj12bot|dotbot|blexbot|dataforseobot|serpstatbot|megaindex|sogou|baiduspider|360spider|yisouspider/i;

const WINDOW_MS = 60_000;
const LIMIT_DEFAULT = 120; // requests per minute per IP
const LIMIT_NG = 600;
const hits = new Map<string, { count: number; reset: number }>();

function rateLimited(ip: string, limit: number): boolean {
  const now = Date.now();
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.reset < now) hits.delete(k);
  }
  const e = hits.get(ip);
  if (!e || e.reset < now) {
    hits.set(ip, { count: 1, reset: now + WINDOW_MS });
    return false;
  }
  e.count++;
  return e.count > limit;
}

const botProtectionMiddleware = createMiddleware().server(async ({ next, request }) => {
  const ua = request.headers.get("user-agent") ?? "";
  const url = new URL(request.url);
  const isLocal = url.hostname === "localhost" || url.hostname === "127.0.0.1";
  if (isLocal || GOOD_BOTS.test(ua)) return next();

  const path = url.pathname;
  const isStatic = path.startsWith("/assets/") || /\.(js|css|png|jpe?g|webp|avif|svg|ico|woff2?)$/.test(path);

  if (!ua || ua.length < 10 || BAD_BOTS.test(ua)) {
    return new Response("Automated access is not allowed.", {
      status: 403,
      headers: { "content-type": "text/plain; charset=utf-8" },
    });
  }
  if (isStatic) return next();

  const ip =
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "";
  const country = (request.headers.get("cf-ipcountry") ?? "").toUpperCase();
  if (ip && rateLimited(ip, country === "NG" ? LIMIT_NG : LIMIT_DEFAULT)) {
    return new Response("Too many requests. Please slow down.", {
      status: 429,
      headers: { "content-type": "text/plain; charset=utf-8", "retry-after": "60" },
    });
  }
  return next();
});

const vehicleRedirectMiddleware = createMiddleware().server(async ({ next, request }) => {
  if (request.method !== "GET" && request.method !== "HEAD") return next();
  const url = new URL(request.url);
  const parts = url.pathname.split("/").filter(Boolean);
  if (!parts.length || /\.[a-z0-9]+$/i.test(url.pathname) || ["api", "assets", "product", "blog", "admin", "collections", "delivery", "car-accessories", "seat-covers-by-colors"].includes(parts[0] ?? "")) return next();
  const { getCatalog } = await import("./lib/catalog.server");
  const { vehicleRedirect } = await import("./lib/vehicle-consolidation");
  const target = vehicleRedirect(url.pathname, await getCatalog());
  if (!target) return next();
  return new Response(null, { status: 301, headers: { Location: target, "Cache-Control": "public, max-age=300" } });
});

export const startInstance = createStart(() => ({
  functionMiddleware: [attachSupabaseAuth],
  requestMiddleware: [geoBlockMiddleware, botProtectionMiddleware, errorMiddleware, csrfMiddleware, vehicleRedirectMiddleware],
}));
