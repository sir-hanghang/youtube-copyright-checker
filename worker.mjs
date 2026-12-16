// The site's Worker: it serves the built pages from ASSETS and answers the
// /api routes the backend contract declares (auth, payments, scans, contact).
// Everything a visitor's browser receives passes through here, so the
// transport rules live in this one file:
//   - plain http answers 301 (GET, HEAD; 308 other methods) to https,
//     never for localhost or an IP, never a loop;
//   - a page without its trailing slash answers 308 to the slash form
//     (same origin and query); /api routes are never redirected;
//   - /_next/static/ files answer immutable caching; HTML never caches;
//   - every response of a preview (any host but production's) carries
//     X-Robots-Tag: noindex, nofollow;
//   - every https response carries HSTS and nosniff; production also
//     X-Frame-Options: DENY and its workers.dev host moves to the site's
//     own address (NEXT_PUBLIC_SITE_URL, recorded in [env.production.vars]
//     only; the preview and dev Workers never redirect).
import { handleApi } from "./backend/api.mjs";
import { cspScriptSrcHosts } from "./scripts/csp-script-hosts.mjs";
import siteConfig from "./lib/site-config.json";
import cspManifest from "./lib/csp-script-manifest.json";

// The tags lib/site-config.json may load (components/Analytics.tsx) and the
// reporting endpoints they post measurements to. The script hosts come from
// the shared allowlist (cspScriptSrcHosts), so a tag Shipsite adds to the
// config is allowed here without a second list to keep in sync; the base
// report hosts are GA4's collect endpoints, Cloudflare Web Analytics' ingest
// and Plausible's event API (its own origin, read from the config).
const plausibleOrigin = (() => {
  const plausible = siteConfig?.analyticsTags?.plausible?.src;
  if (typeof plausible === "string" && plausible) {
    try {
      const origin = new URL(plausible).origin;
      if (origin.startsWith("https://")) return origin;
    } catch {
      // An unparseable address contributes no origin.
    }
  }
  return null;
})();

const REPORT_HOSTS = (() => {
  const hosts = new Set([
    "https://*.google-analytics.com",
    "https://*.analytics.google.com",
    "https://cloudflareinsights.com",
  ]);
  if (plausibleOrigin) hosts.add(plausibleOrigin);
  return [...hosts].sort((left, right) => left.localeCompare(right, "en")).join(" ");
})();

// Every host the measurement tags load scripts from or report to, so a tag
// in the config can never be blocked by CSP. Added on top of whatever the
// directive already carries — existing sources are preserved, never replaced.
const MEASUREMENT_HOSTS = Object.freeze([
  "https://*.google-analytics.com",
  "https://*.analytics.google.com",
  "https://*.googletagmanager.com",
  "https://www.google.com",
  "https://*.clarity.ms",
  "https://cloudflareinsights.com",
  "https://static.cloudflareinsights.com",
]);

function withMeasurementHosts(existingSources, extraHost = null) {
  const sources = new Set(existingSources);
  for (const host of MEASUREMENT_HOSTS) sources.add(host);
  if (extraHost) sources.add(extraHost);
  return [...sources].sort((left, right) => left.localeCompare(right, "en")).join(" ");
}

// The build's postbuild step (scripts/generate-csp-manifest.mjs) hashes every
// executable inline <script> in the static export, per route, into
// lib/csp-script-manifest.json. With those hashes script-src needs no
// 'unsafe-inline' or 'unsafe-eval': a page runs only the scripts its own
// build shipped. An unknown route (the not-found page served at any path)
// falls back to the union of every route's hashes; an empty manifest falls
// open to the previous behavior rather than breaking a served page.
const SCRIPT_HASHES_BY_ROUTE = cspManifest?.routes ?? {};
const ALL_SCRIPT_HASHES = [...new Set(Object.values(SCRIPT_HASHES_BY_ROUTE).flat())]
  .sort((left, right) => left.localeCompare(right, "en"));

function scriptHashesFor(pathname) {
  let route = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return SCRIPT_HASHES_BY_ROUTE[route] ?? ALL_SCRIPT_HASHES;
}

function cspFor(pathname) {
  // Hash-source expressions must be single-quoted: an unquoted `sha256-…`
  // token parses as a host source and Chromium reports it invalid.
  const inlineSources = ALL_SCRIPT_HASHES.length
    ? scriptHashesFor(pathname).map((hash) => `'${hash}'`).join(" ")
    : "'unsafe-inline' 'unsafe-eval'";
  return [
    "default-src 'self'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    `script-src 'self' ${inlineSources} ${withMeasurementHosts(cspScriptSrcHosts(siteConfig), plausibleOrigin)}`,
    `img-src 'self' data: ${REPORT_HOSTS} https://static.cloudflareinsights.com`,
    `connect-src 'self' ${withMeasurementHosts(REPORT_HOSTS.split(" "), plausibleOrigin)}`,
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

const HOSTNAME = /^(?:localhost|\d{1,3}(?:\.\d{1,3}){3}|\[[0-9a-f:]+\])$/i;

// A production request for a static public page on the www alias of the
// canonical host answers 301 on the canonical host. Only static public
// pages: never /api (custom routes are answered before this is consulted),
// never auth, payment or checkout paths, never a request carrying a
// sign-in or checkout query, never the preview, never a non-production
// environment, and never an uncertain site address (not https, a port, a
// subpath, a single-label host or a platform host). Exported for the
// synthetic-request checks; the handler is the only production caller.
export function publicHostRedirect(request, env) {
  if (env.SHIPSITE_ENVIRONMENT !== "production" || !["GET", "HEAD"].includes(request.method)) return null;
  const url = new URL(request.url);
  let site;
  try { site = new URL(env.NEXT_PUBLIC_SITE_URL); } catch { return null; }
  if (site.protocol !== "https:" || site.port || site.pathname !== "/" || url.port || url.protocol !== "https:" ||
      !site.hostname.includes(".") || /(?:^|\.)(?:workers\.dev|pages\.dev|localhost)$/.test(site.hostname)) return null;
  const twin = site.hostname.startsWith("www.") ? site.hostname.slice(4) : "www." + site.hostname;
  if (url.hostname !== twin || !/^\/(?:[a-z0-9-]+\/)*[a-z0-9-]*$|^\/(?:robots\.txt|sitemap\.xml)$/i.test(url.pathname) ||
      /\/(?:api|auth|oauth|callback|login|logout|sign-?in|sign-?up|account|billing|checkout|pay|payment|webhook|admin)(?:\/|$)/i.test(url.pathname) ||
      /(?:^|[?&])(?:code|token|state|session_id)=/i.test(url.search)) return null;
  url.hostname = site.hostname;
  return url.href;
}

// Public hashed CSS survives a deploy: a 200 text/css answer of one of the
// public hashed style paths is kept in the cache, and a production 404 for
// the exact same address is answered from that copy while the new build's
// asset list settles. Only production, only GET without a search, only the
// exact hashed paths, never with credentials or a range. Exported for the
// synthetic-request checks; the handler is the only production caller.
async function retainedStyle(request, response, env, ctx) {
  const url = new URL(request.url);
  if (env.SHIPSITE_ENVIRONMENT !== "production" || request.method !== "GET" || url.search ||
      request.headers.has("Authorization") || request.headers.has("Range") ||
      !/^\/(?:_next\/static\/(?:chunks|css)|__shipsite\/static)\/(?:recipe\.)?[a-z0-9_-]{8,}\.css$/i.test(url.pathname)) return response;
  try {
    const cache = globalThis.caches?.default;
    if (!cache) return response;
    if (response.status === 404) {
      const old = await cache.match(url.href);
      if (old?.status === 200 && old.headers.get("X-Shipsite-Style") === "1" && /^text\/css\b/i.test(old.headers.get("Content-Type"))) return old;
    }
    if (ctx?.waitUntil && response.status === 200 && /^text\/css\b/i.test(response.headers.get("Content-Type")) &&
        !response.headers.has("Set-Cookie") && !/private|no-store/i.test(response.headers.get("Cache-Control"))) {
      const copy = new Response(response.clone().body, { headers: {
        "Content-Type": "text/css; charset=utf-8", "Cache-Control": "public, max-age=2592000, immutable", "X-Shipsite-Style": "1",
      } });
      ctx.waitUntil(cache.put(url.href, copy).catch(() => {}));
    }
  } catch { /* Cache availability never blocks asset delivery. */ }
  return response;
}

function redirect(location, status, request, production) {
  const response = new Response(null, { status, headers: { Location: location } });
  return finalize(response, new URL(request.url), { production });
}

/** The transport rules and security headers, applied to every response. */
function finalize(response, url, { production }) {
  const out = new Response(response.body, response);
  out.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains");
  out.headers.set("X-Content-Type-Options", "nosniff");
  out.headers.set("Content-Security-Policy", cspFor(url.pathname));
  if (production) out.headers.set("X-Frame-Options", "DENY");
  if (!production) out.headers.set("X-Robots-Tag", "noindex, nofollow");
  const type = out.headers.get("content-type") || "";
  if (url.pathname.startsWith("/_next/static/")) {
    out.headers.set("Cache-Control", "public, max-age=31536000, immutable");
  } else if (type.includes("text/html")) {
    out.headers.set("Cache-Control", "no-cache");
  }
  return out;
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const production = env.SHIPSITE_ENVIRONMENT === "production";

    // Production answers its public address; its workers.dev host moves there.
    // The preview and the dev Worker never redirect (they are noindex anyway).
    const siteUrl = env.NEXT_PUBLIC_SITE_URL ? new URL(env.NEXT_PUBLIC_SITE_URL) : null;
    if (production && siteUrl && url.hostname.endsWith(".workers.dev") && url.hostname !== siteUrl.hostname) {
      return redirect(siteUrl.origin + url.pathname + url.search, 301, request, production);
    }

    // Plain http moves to https (GET/HEAD 301, other methods 308), never for
    // localhost or an IP, never a loop.
    const proto = request.headers.get("x-forwarded-proto") || url.protocol.replace(":", "");
    if (proto === "http" && !HOSTNAME.test(url.hostname)) {
      const https = new URL(url.toString());
      https.protocol = "https:";
      return redirect(https.toString(), request.method === "GET" || request.method === "HEAD" ? 301 : 308, request, production);
    }

    // The backend contract's routes. Never redirected, answered by the router.
    if (url.pathname === "/api" || url.pathname.startsWith("/api/")) {
      const response = await handleApi(request, env, ctx);
      return finalize(response, url, { production });
    }

    // The www alias moves to the canonical host, static public pages only,
    // after custom routes. Never for API, payment, auth or the preview; the
    // helper returns null for uncertain or conflicting host rules.
    const alias = publicHostRedirect(request, env);
    if (alias) return redirect(alias, 301, request, production);

    // A page without its trailing slash answers 308 to the slash form, same
    // origin and query. Paths with a dot (files) are left to the asset layer.
    const { pathname } = url;
    const lastSegment = pathname.slice(pathname.lastIndexOf("/") + 1);
    if (pathname !== "/" && lastSegment !== "" && !lastSegment.includes(".")) {
      return redirect(url.origin + pathname + "/" + url.search, 308, request, production);
    }

    const response = await env.ASSETS.fetch(request);
    // Cached public hashed CSS is restored on a production 404; the helper is
    // awaited so finalize applies the security headers to what it returns.
    return finalize(await retainedStyle(request, response, env, ctx), url, { production });
  },
};
