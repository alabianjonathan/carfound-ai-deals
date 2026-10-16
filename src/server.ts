import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

// Short-lived edge cache for busy public pages so visitors get ready-made HTML
// instead of waiting for a fresh render. Only plain GETs with no query string.
const EDGE_TTL = 120;
const EDGE_CACHE_PATHS = new Set(["/", "/shop"]);
function isEdgeCacheable(request: Request): boolean {
  if (request.method !== "GET") return false;
  const url = new URL(request.url);
  if (url.search || !EDGE_CACHE_PATHS.has(url.pathname)) return false;
  if (url.hostname === "localhost" || url.hostname.includes("preview")) return false;
  const country = (request.headers.get("cf-ipcountry") ?? "").toUpperCase();
  if (country === "CN" || country === "HK") return false; // keep geo-block in charge
  return !request.headers.has("authorization");
}
function getEdgeCache(): Cache | null {
  try {
    return (globalThis as unknown as { caches?: { default?: Cache } }).caches?.default ?? null;
  } catch {
    return null;
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    try {
      const cacheable = isEdgeCacheable(request);
      const edgeCache = cacheable ? getEdgeCache() : null;
      if (edgeCache) {
        const hit = await edgeCache.match(request).catch(() => undefined);
        if (hit) return hit;
      }
      const handler = await getServerEntry();
      const response = await normalizeCatastrophicSsrResponse(await handler.fetch(request, env, ctx));
      if (cacheable && response.status === 200 && !response.headers.has("set-cookie") && (response.headers.get("content-type") ?? "").includes("text/html")) {
        const out = new Response(response.body, response);
        out.headers.set("cache-control", `public, max-age=0, s-maxage=${EDGE_TTL}, stale-while-revalidate=600`);
        if (edgeCache) {
          const waitUntil = (ctx as { waitUntil?: (p: Promise<unknown>) => void } | undefined)?.waitUntil;
          const put = edgeCache.put(request, out.clone()).catch(() => undefined);
          if (waitUntil) waitUntil.call(ctx, put);
        }
        return out;
      }
      return response;
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
