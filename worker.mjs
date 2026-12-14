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

const CSP = [
  "default-src 'self'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  `script-src 'self' 'unsafe-inline' ${withMeasurementHosts(cspScriptSrcHosts(siteConfig), plausibleOrigin)}`,
  `img-src 'self' data: ${REPORT_HOSTS} https://static.cloudflareinsights.com`,
  `connect-src 'self' ${withMeasurementHosts(REPORT_HOSTS.split(" "), plausibleOrigin)}`,
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const HOSTNAME = /^(?:localhost|\d{1,3}(?:\.\d{1,3}){3}|\[[0-9a-f:]+\])$/i;

function redirect(location, status, request, production) {
  const response = new Response(null, { status, headers: { Location: location } });
  return finalize(response, new URL(request.url), { production });
}

/** The transport rules and security headers, applied to every response. */
function finalize(response, url, { production }) {
  const out = new Response(response.body, response);
  out.headers.set("Strict-Transport-Security", "max-age=63072000; includeSubDomains");
  out.headers.set("X-Content-Type-Options", "nosniff");
  out.headers.set("Content-Security-Policy", CSP);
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

    // A page without its trailing slash answers 308 to the slash form, same
    // origin and query. Paths with a dot (files) are left to the asset layer.
    const { pathname } = url;
    const lastSegment = pathname.slice(pathname.lastIndexOf("/") + 1);
    if (pathname !== "/" && lastSegment !== "" && !lastSegment.includes(".")) {
      return redirect(url.origin + pathname + "/" + url.search, 308, request, production);
    }

    const response = await env.ASSETS.fetch(request);
    return finalize(response, url, { production });
  },
};
