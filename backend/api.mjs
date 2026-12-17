import { recordEvent, allowEvent } from "./events.mjs";
// The backend contract's /api routes, served by worker.mjs. D1 (binding DB)
// holds users, sessions, orders, usage counters, scan history and the
// contact messages. Every secret is read lazily and treated as absent until
// the owner adds it: Google sign-in answers sign_in_ready:false, payments
// answer payment_not_connected, scans answer audd_not_connected — and each
// feature turns itself on the moment its key lands on the Worker.
import { evaluateAndRecord } from "./scan.mjs";

const SESSION_COOKIE = "ycc_session";
const STATE_COOKIE = "ycc_oauth_state";
// Readable (no HttpOnly) marker the callback sets alongside the session so a
// client may shortcut; the client no longer gates on it — /api/auth/me is
// always asked (the hint once went missing on the Google return and the
// header kept showing "Sign in").
const HINT_COOKIE = "shipsite_session_hint";
const SESSION_DAYS = 30;
// Generous enough that a real visitor, QA's real-use steps and sequential
// browser runs never meet it (a full verify pass posts fewer than ten from
// one address), tight enough that a flood is capped: 20 stored messages an
// hour per address.
const CONTACT_RATE_LIMIT = 20;
const CONTACT_RATE_WINDOW = "1 hour";
const RAW_RETENTION_DAYS = 7;

const MONTHLY_ALLOWANCE = { "starter-mo": 15, "studio-mo": 50, "starter-yr": 15, "studio-yr": 50 };
const PACK_ALLOWANCE = { "pack-5": 5, "pack-25": 25 };

// A Headers instance in extraHeaders appends every entry (so several
// Set-Cookie headers are sent as independent headers, never comma-joined
// into one — a browser does not reliably parse comma-joined cookies).
function withExtraHeaders(base, extraHeaders) {
  const headers = new Headers(base);
  if (extraHeaders instanceof Headers) {
    for (const [name, value] of extraHeaders) headers.append(name, value);
  } else {
    for (const [name, value] of Object.entries(extraHeaders)) headers.append(name, value);
  }
  return headers;
}

function json(data, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: withExtraHeaders({ "content-type": "application/json; charset=utf-8", "cache-control": "no-store" }, extraHeaders),
  });
}

function browserRedirect(location, extraHeaders = {}) {
  return new Response(null, { status: 302, headers: withExtraHeaders({ Location: location, "cache-control": "no-store" }, extraHeaders) });
}

async function sha256Hex(text) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function randomHex(bytes = 32) {
  const buf = new Uint8Array(bytes);
  crypto.getRandomValues(buf);
  return [...buf].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function cookieHeader(name, value, maxAge) {
  return `${name}=${value}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

/** The session hint: readable by the page's own JS, never a credential. */
function hintCookieHeader(name, value, maxAge) {
  return `${name}=${value}; Path=/; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

function readCookie(request, name) {
  const header = request.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return null;
}

/** The signed-in visitor, or null. Expired sessions are deleted on sight. */
async function currentSession(request, db) {
  if (!db) return null;
  const sessionId = readCookie(request, SESSION_COOKIE);
  if (!sessionId) return null;
  const rows = await db
    .prepare(
      `SELECT s.id AS session_id, s.expires_at, u.id AS user_id, u.google_sub, u.email, u.display_name, u.picture_url
       FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.id = ?1`,
    )
    .bind(sessionId)
    .all();
  const row = rows.results?.[0];
  if (!row) return null;
  if (row.expires_at <= new Date().toISOString().replace("T", " ").slice(0, 19)) {
    await db.prepare("DELETE FROM sessions WHERE id = ?1").bind(sessionId).run();
    return null;
  }
  return row;
}

async function d1Ready(db) {
  if (!db) return false;
  try {
    await db.prepare("SELECT 1").first();
    return true;
  } catch {
    return false;
  }
}

function googleReady(env) {
  return Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
}

function paymentsReady(env) {
  return Boolean(env.PAYMENT_SECRET_KEY || env.PAYMENT_TEST_SECRET_KEY);
}

/** A caller that opened the route as a page (the header's sign-in button, a
 * checkout link) rather than a script: browsers navigate. The platform's
 * signed-out-caller rule answers a browser with a 302 to sign-in and a
 * scripted call with 401 JSON. */
function isBrowserCall(request) {
  const mode = (request.headers.get("sec-fetch-mode") || "").toLowerCase();
  const accept = request.headers.get("accept") || "";
  return mode === "navigate" || accept.includes("text/html");
}

/** The visitor's plan and scan allowance, from the newest active order. */
async function planFor(env, db, userId) {
  const free = { plan: "free", scan_allowance: null, scans_used: 0, scans_remaining: null, renews_at: null };
  if (!userId || !(await d1Ready(db))) return free;
  const order = (
    await db
      .prepare(`SELECT plan, status, period_end FROM orders WHERE user_id = ?1 AND status IN ('active','paid') ORDER BY id DESC LIMIT 1`)
      .bind(userId)
      .first()
  ) || null;
  if (!order) return free;
  const allowance = MONTHLY_ALLOWANCE[order.plan] ?? PACK_ALLOWANCE[order.plan] ?? null;
  const usedRow = allowance
    ? await db
        .prepare(
          `SELECT COALESCE(SUM(scans_used), 0) AS used FROM usage_counters WHERE user_id = ?1 ${
            MONTHLY_ALLOWANCE[order.plan] ? "AND period_start >= strftime('%Y-%m', 'now')" : ""
          }`,
        )
        .bind(userId)
        .first()
    : { used: 0 };
  const used = Number(usedRow?.used ?? 0);
  return {
    plan: order.plan,
    scan_allowance: allowance,
    scans_used: used,
    scans_remaining: allowance === null ? null : Math.max(0, allowance - used),
    renews_at: order.period_end || null,
  };
}

async function createSession(db, userId) {
  const id = randomHex(32);
  const expires = new Date(Date.now() + SESSION_DAYS * 86400_000).toISOString().replace("T", " ").slice(0, 19);
  await db.prepare("INSERT INTO sessions (id, user_id, expires_at) VALUES (?1, ?2, ?3)").bind(id, userId, expires).run();
  await db.prepare("DELETE FROM sessions WHERE expires_at <= ?1").bind(expires).run();
  return id;
}

/** Stripe signature check: HMAC-SHA256 over "{t}.{payload}" against v1. */
async function stripeSignatureValid(request, payload, secret) {
  const header = request.headers.get("stripe-signature");
  if (!header || !secret) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=")));
  const t = parts.t;
  const signed = parts.v1;
  if (!t || !signed) return false;
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${t}.${payload}`));
  const expected = [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return expected.length === signed.length && crypto.subtle.timingSafeEqual
    ? crypto.subtle.timingSafeEqual(new TextEncoder().encode(expected), new TextEncoder().encode(signed))
    : expected === signed;
}

export async function handleApi(request, env, ctx) {
  const url = new URL(request.url);
  const { pathname } = url;
  const method = request.method;
  const db = env.DB;
  const origin = url.origin;

  if (pathname === "/api/health" && method === "GET") {
    return json({ ok: true });
  }

  // Real proof beside the offer: how many checks were completed here in the
  // last 7 days, counted from the site's own event record. Nothing is
  // invented — a deployment with no completed checks answers 0, and the page
  // shows no line at all (a zero is never displayed as social proof).
  if (pathname === "/api/_site/proof" && method === "GET") {
    if (!(await d1Ready(db))) return json({ results7d: 0 });
    const since = new Date(Date.now() - 7 * 86400000).toISOString();
    const row = await db
      .prepare(`SELECT COUNT(*) AS n FROM shipsite_events WHERE name = 'task_complete' AND COALESCE(json_extract(props, '$.probe'),0)=0 AND occurred_at >= ?1`)
      .bind(since)
      .first();
    return json({ results7d: row?.n ?? 0 });
  }

  // --- Sign-in with Google -------------------------------------------------
  if (pathname === "/api/auth/config" && method === "GET") {
    return json({ sign_in_ready: googleReady(env) });
  }

  if (pathname === "/api/auth/google/start" && method === "GET") {
    if (!googleReady(env)) {
      // The contract's answer while GOOGLE_CLIENT_ID/SECRET are missing: a
      // browser goes home with the reason in the query, a script gets 409.
      return isBrowserCall(request)
        ? browserRedirect("/?sign_in=google_auth_not_configured")
        : json({ error: "google_auth_not_configured" }, 409);
    }
    // Where the browser lands after Google returns. The header's links send
    // returnTo; older links may still say next. Only a same-origin path is
    // kept — anything else (//host, a scheme, an empty value) falls back to /.
    const requestedNext = url.searchParams.get("returnTo") ?? url.searchParams.get("next");
    const safeNext = requestedNext && /^\/(?!\/)/.test(requestedNext) ? requestedNext : "/";
    const state = randomHex(16);
    const authorize = new URL("https://accounts.google.com/o/oauth2/v2/auth");
    authorize.searchParams.set("client_id", env.GOOGLE_CLIENT_ID);
    authorize.searchParams.set("redirect_uri", `${origin}/api/auth/google/callback`);
    authorize.searchParams.set("response_type", "code");
    authorize.searchParams.set("scope", "openid email profile");
    authorize.searchParams.set("state", state);
    // The return path rides inside the state cookie (state|encoded next), so
    // the callback needs only what the visitor's browser already holds —
    // Google's redirect is not trusted to carry it.
    return browserRedirect(authorize.toString(), { "Set-Cookie": cookieHeader(STATE_COOKIE, `${state}|${encodeURIComponent(safeNext)}`, 600) });
  }

  if (pathname === "/api/auth/google/callback" && method === "GET") {
    if (!googleReady(env)) {
      // The owner's Google keys are not on the Worker yet: a browser goes
      // home with the reason in the query; a script's call gets JSON (409),
      // not a redirect it cannot use — the signed-out-caller rule, answered
      // by how the caller asked.
      return isBrowserCall(request)
        ? browserRedirect("/?sign_in=unavailable")
        : json({ error: "google_auth_not_configured" }, 409);
    }
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    // The state cookie holds "state|encoded return path" (older cookies may
    // hold the state alone). Only the state part is compared; the path is
    // re-validated here exactly as at the start.
    const stored = readCookie(request, STATE_COOKIE) || "";
    const sep = stored.indexOf("|");
    const expectedState = sep === -1 ? stored : stored.slice(0, sep);
    let storedNext = "/";
    if (sep !== -1) {
      try { storedNext = decodeURIComponent(stored.slice(sep + 1)) || "/"; } catch { storedNext = "/"; }
    }
    if (!/^\/(?!\/)/.test(storedNext)) storedNext = "/";
    if (!code || !state || state !== expectedState) {
      // A browser goes home with the reason; the contract's scripted answer
      // for a state that does not verify is 400 invalid_state.
      return isBrowserCall(request)
        ? browserRedirect("/?sign_in=failed")
        : json({ error: "invalid_state" }, 400);
    }
    let email = null;
    let sub = null;
    let name = null;
    let picture = null;
    try {
      const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          code,
          client_id: env.GOOGLE_CLIENT_ID,
          client_secret: env.GOOGLE_CLIENT_SECRET,
          redirect_uri: `${origin}/api/auth/google/callback`,
          grant_type: "authorization_code",
        }),
      });
      const tokens = await tokenResponse.json();
      if (!tokens.access_token) return browserRedirect("/?sign_in=failed");
      const userinfo = await (await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
        headers: { authorization: `Bearer ${tokens.access_token}` },
      })).json();
      email = userinfo.email || null;
      sub = userinfo.sub || null;
      // The Google profile the header shows after sign-in. The name is
      // trimmed and capped; the picture must be an https URL.
      name = typeof userinfo.name === "string" && userinfo.name.trim() ? userinfo.name.trim().slice(0, 120) : null;
      picture = typeof userinfo.picture === "string" && /^https:\/\//.test(userinfo.picture) ? userinfo.picture : null;
    } catch {
      return browserRedirect("/?sign_in=failed");
    }
    if (!email || !sub || !(await d1Ready(db))) return browserRedirect("/?sign_in=failed");
    await db
      .prepare(
        `INSERT INTO users (google_sub, email, display_name, picture_url) VALUES (?1, ?2, ?3, ?4)
         ON CONFLICT(google_sub) DO UPDATE SET email = excluded.email, display_name = excluded.display_name, picture_url = excluded.picture_url`,
      )
      .bind(sub, email, name, picture)
      .run();
    const user = await db.prepare("SELECT id FROM users WHERE google_sub = ?1").bind(sub).first();
    const sessionId = await createSession(db, user.id);
    // The validated return path from the state cookie, never from Google's
    // redirect query.
    const target = /^\/(?!\/)/.test(storedNext) ? storedNext : "/";
    // Three independent Set-Cookie headers — a comma-joined pair is not
    // reliably parsed by browsers, which is why the session sometimes never
    // stuck: the HttpOnly session cookie, a JS-readable hint, and the
    // cleared state cookie. The session stays HttpOnly, Secure, SameSite=Lax.
    const cookies = new Headers();
    cookies.append("Set-Cookie", cookieHeader(SESSION_COOKIE, sessionId, SESSION_DAYS * 86400));
    cookies.append("Set-Cookie", hintCookieHeader(HINT_COOKIE, "1", SESSION_DAYS * 86400));
    cookies.append("Set-Cookie", cookieHeader(STATE_COOKIE, "", 0));
    return browserRedirect(target, cookies);
  }

  if (pathname === "/api/auth/me" && method === "GET") {
    const session = await currentSession(request, db);
    if (!session) return json({ signed_in: false, signedIn: false, email: null, user: null }, 401);
    const plan = await planFor(env, db, session.user_id);
    // One unified envelope for every client: user { email, name, picture }
    // beside the plan fields, which are answered exactly as before. The
    // display name is null when the profile was never captured; the header
    // then shows the email's local part. subscription names whether the
    // account holds a paid plan (a plan other than free).
    return json({
      signed_in: true,
      signedIn: true,
      email: session.email,
      user: {
        email: session.email,
        name: typeof session.display_name === "string" && session.display_name.trim() ? session.display_name.trim() : null,
        picture: typeof session.picture_url === "string" && /^https:\/\//.test(session.picture_url) ? session.picture_url : null,
      },
      ...plan,
      subscription: plan.plan !== "free",
    });
  }

  if (pathname === "/api/auth/logout" && method === "POST") {
    const sessionId = readCookie(request, SESSION_COOKIE);
    if (sessionId && (await d1Ready(db))) {
      await db.prepare("DELETE FROM sessions WHERE id = ?1").bind(sessionId).run();
    }
    // Both cookies are cleared as independent Set-Cookie headers.
    const cleared = new Headers();
    cleared.append("Set-Cookie", cookieHeader(SESSION_COOKIE, "", 0));
    cleared.append("Set-Cookie", hintCookieHeader(HINT_COOKIE, "", 0));
    return json({ ok: true }, 200, cleared);
  }

  // --- Payments (Stripe) ---------------------------------------------------
  // Selling is live: the checkout charges with the price ids pinned in
  // wrangler.toml per environment (test ids on the preview, live ids on
  // production), one price per tier at exactly the amount and period the
  // pricing page shows.
  const paymentKey = () =>
    env.SHIPSITE_ENVIRONMENT === "production"
      ? env.PAYMENT_SECRET_KEY
      : env.PAYMENT_TEST_SECRET_KEY || env.PAYMENT_SECRET_KEY;
  const RECURRING_TIERS = new Set(["starter", "starter-annual", "studio", "studio-annual"]);
  const PRICE_FOR_TIER = {
    starter: env.PRICE_STARTER,
    "starter-annual": env.PRICE_STARTER_ANNUAL,
    studio: env.PRICE_STUDIO,
    "studio-annual": env.PRICE_STUDIO_ANNUAL,
    "pack-5": env.PRICE_PACK_5,
    "pack-25": env.PRICE_PACK_25,
  };
  const stripeGet = async (key, path) => {
    const response = await fetch(`https://api.stripe.com/v1/${path}`, { headers: { Authorization: `Bearer ${key}` } });
    return response.ok ? response.json() : null;
  };
  const stripePost = async (key, path, params) => {
    const response = await fetch(`https://api.stripe.com/v1/${path}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "content-type": "application/x-www-form-urlencoded" },
      body: params,
    });
    return response.ok ? response.json() : null;
  };
  if (pathname === "/api/pay/checkout" && method === "GET") {
    // Sign-in comes first (the contract: a signed-out visitor is sent to
    // Google sign-in, then on to Stripe hosted checkout); answered by how
    // the caller asked, per the signed-out-caller rule.
    const session = await currentSession(request, db);
    if (!session) {
      if (!isBrowserCall(request)) return json({ error: "auth_required" }, 401);
      const next = encodeURIComponent(`${pathname}${url.search}`);
      return browserRedirect(`/api/auth/google/start?next=${next}`);
    }
    if (!paymentsReady(env)) return json({ error: "payment_not_connected" }, 503);
    const tier = url.searchParams.get("plan") || "";
    const priceId = PRICE_FOR_TIER[tier];
    if (!priceId) return json({ error: "price_not_configured" }, 503);
    const origin = new URL(request.url).origin;
    const recurring = RECURRING_TIERS.has(tier);
    const params = new URLSearchParams({
      mode: recurring ? "subscription" : "payment",
      "line_items[0][price]": priceId,
      "line_items[0][quantity]": "1",
      success_url: `${origin}/api/pay/return?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${origin}/pricing/?checkout=cancelled`,
      client_reference_id: String(session.user_id),
      customer_email: session.email || "",
      "metadata[shipsite_project_id]": env.SHIPSITE_PROJECT_ID || "",
      "metadata[shipsite_tier_id]": tier,
      "metadata[user_id]": String(session.user_id),
    });
    if (recurring) {
      params.set("subscription_data[metadata][shipsite_project_id]", env.SHIPSITE_PROJECT_ID || "");
      params.set("subscription_data[metadata][shipsite_tier_id]", tier);
      params.set("subscription_data[metadata][user_id]", String(session.user_id));
      // The page's intro offer ($2.50 for Starter's first month) is for
      // first-time buyers only: the coupon goes on only when this email has
      // never had a paid invoice here, so a returning customer never sees it.
      if (tier === "starter" && env.PAYMENT_INTRO_COUPON_ID) {
        const customers = await stripeGet(paymentKey(), `customers?email=${encodeURIComponent(session.email || "")}&limit=1`);
        let customer = customers?.data?.[0]?.id || null;
        const paidBefore = customer ? await stripeGet(paymentKey(), `invoices?customer=${customer}&status=paid&limit=1`) : { data: [] };
        if (!paidBefore?.data?.length) {
          if (!customer) {
            const created = await stripePost(
              paymentKey(),
              "customers",
              new URLSearchParams({ email: session.email || "", "metadata[shipsite_project_id]": env.SHIPSITE_PROJECT_ID || "" }),
            );
            customer = created?.id || null;
          }
          if (customer) {
            params.set("customer", customer);
            params.delete("customer_email");
            // Stripe Checkout carries subscription discounts at the session's
            // top level (subscription_data[discounts] is not a parameter).
            params.set("discounts[0][coupon]", env.PAYMENT_INTRO_COUPON_ID);
          }
        }
      }
    }
    const checkout = await stripePost(paymentKey(), "checkout/sessions", params);
    if (!checkout?.url) return json({ error: "checkout_failed" }, 502);
    return browserRedirect(checkout.url);
  }

  if (pathname === "/api/pay/return" && method === "GET") {
    // Stripe returns the buyer's browser here after checkout. A script
    // probing the route while the owner's payment keys are not bound gets
    // the pinned payments_not_ready answer, not a redirect it cannot use.
    if (!paymentsReady(env) && !isBrowserCall(request)) {
      return json({ error: "payments_not_ready" }, 503);
    }
    if (paymentsReady(env) && (await d1Ready(db))) {
      // Grant on return: the webhook files the same purchase too, but the
      // buyer is here now — read the session back from Stripe and record
      // the order immediately and idempotently, so the plan is live at once.
      const grantId = url.searchParams.get("session_id") || "";
      if (/^[A-Za-z0-9_-]{10,200}$/.test(grantId)) {
        const checkout = await stripeGet(paymentKey(), `checkout/sessions/${grantId}`);
        const tier = checkout?.metadata?.shipsite_tier_id;
        const paidOut = checkout?.payment_status === "paid" || checkout?.status === "complete";
        if (checkout && tier && paidOut && checkout.metadata?.user_id) {
          try {
            await db
              .prepare(
                `INSERT INTO orders (user_id, stripe_event_id, checkout_session_id, plan, status, period_end) VALUES (?1, ?2, ?3, ?4, 'active', ?5)
                 ON CONFLICT(stripe_event_id) DO NOTHING`,
              )
              .bind(String(checkout.metadata.user_id), `return:${grantId}`, checkout.id, tier, null)
              .run();
          } catch {
            // An unknown user id or a re-run must never break the buyer's
            // way back into the site; the webhook still files the purchase.
          }
        }
      }
    }
    return browserRedirect(paymentsReady(env) ? "/?payment=return" : "/?payment=unavailable");
  }

  if (pathname === "/api/pay/webhook" && method === "POST") {
    const secret = env.PAYMENT_WEBHOOK_SECRET;
    const payload = await request.text();
    if (!secret || !(await stripeSignatureValid(request, payload, secret))) {
      return json({ error: "invalid_signature" }, 400);
    }
    let event;
    try {
      event = JSON.parse(payload);
    } catch {
      return json({ error: "invalid_payload" }, 400);
    }
    if (!(await d1Ready(db))) return json({ error: "database_unavailable" }, 503);
    const type = event?.type || "";
    const object = event?.data?.object || {};
    if (type === "checkout.session.completed" || type === "customer.subscription.created" || type === "customer.subscription.updated") {
      const tier = object?.metadata?.shipsite_tier_id || object?.metadata?.tier || null;
      if (tier) {
        const email = object?.customer_details?.email || object?.customer_email || null;
        let userId = typeof object?.metadata?.user_id === "string" && object.metadata.user_id ? object.metadata.user_id : null;
        if (!userId && email) {
          await db.prepare("INSERT OR IGNORE INTO users (google_sub, email) VALUES (?1, ?2)").bind(`stripe:${object.customer || email}`, email).run();
          const row = await db.prepare("SELECT id FROM users WHERE google_sub = ?1").bind(`stripe:${object.customer || email}`).first();
          userId = row?.id ?? null;
        }
        await db
          .prepare(
            `INSERT INTO orders (user_id, stripe_event_id, checkout_session_id, plan, status, period_end) VALUES (?1, ?2, ?3, ?4, 'active', ?5)
             ON CONFLICT(stripe_event_id) DO NOTHING`,
          )
          .bind(
            userId,
            event.id,
            object?.id || null,
            tier,
            object?.current_period_end ? new Date(object.current_period_end * 1000).toISOString() : null,
          )
          .run();
        if (type === "checkout.session.completed" && object.payment_status === "paid" && object.currency === "usd" && object.amount_total > 0) {
          await recordEvent(db, request, "purchase", {
            plan: tier, tier, amount_usd: object.amount_total / 100, amount: object.amount_total / 100,
            billing_period: tier.startsWith("pack-") ? "once" : tier.endsWith("-annual") ? "year" : "month",
            ...(event.livemode === false ? { test: true } : {}),
          }, "/pricing/", `purchase:${object.id}`);
        }
      }
    }
    if (type === "customer.subscription.deleted") {
      await db.prepare(`UPDATE orders SET status = 'canceled' WHERE plan = ?1`).bind(object?.metadata?.shipsite_tier_id || "").run();
    }
    return json({ received: true });
  }

  // The tier catalog, straight from the pricing contract: what each tier
  // gives, per tier, so a client (or QA) reads the entitlements directly.
  // Selling is live: checkout charges exactly these tiers, at the page's
  // prices, the intro offer on Starter monthly included.
  const PLAN_CATALOG = {
    free: { plan: "free", price_usd: 0, scan_allowance: null, scan_window: null, entitlements: ["Full pre-flight checklist on your own device", "No sign-in, nothing leaves the browser"] },
    starter: { plan: "starter", price_usd: 5, intro_price_usd: 2.5, annual_price_usd: 50, scan_allowance: 15, scan_window: "month", entitlements: ["15 cloud scans a month", "A verdict per track: cleared, replace, or the exact evidence to add"] },
    "starter-annual": { plan: "starter-annual", price_usd: 50, monthly_equiv_usd: 4.17, scan_allowance: 15, scan_window: "month", entitlements: ["15 cloud scans a month, billed once a year", "Two months free against the monthly price"] },
    studio: { plan: "studio", price_usd: 15, annual_price_usd: 150, scan_allowance: 50, scan_window: "month", entitlements: ["50 cloud scans a month", "For release pipelines: check a whole batch before upload day"] },
    "studio-annual": { plan: "studio-annual", price_usd: 150, monthly_equiv_usd: 12.5, scan_allowance: 50, scan_window: "month", entitlements: ["50 cloud scans a month, billed once a year", "Two months free against the monthly price"] },
    "pack-5": { plan: "pack-5", price_usd: 5, per_scan_usd: 1, scan_allowance: 5, scan_window: null, entitlements: ["5 cloud scans that never expire"] },
    "pack-25": { plan: "pack-25", price_usd: 20, per_scan_usd: 0.8, scan_allowance: 25, scan_window: null, entitlements: ["25 cloud scans that never expire"] },
  };
  if (pathname === "/api/pay/plan" && method === "GET") {
    // owner-accounts.md: with a checkout session id the route answers whether
    // that purchase was ever granted and what became of it — active,
    // refunded, canceled, or pending when the site never granted it. The
    // lookup is the site's own order book, keyed by the provider's ids.
    const grantSession = url.searchParams.get("session_id");
    if (grantSession) {
      if (!/^[\w-]{4,200}$/.test(grantSession)) return json({ error: "invalid_session" }, 400);
      if (!(await d1Ready(db))) return json({ status: "pending", plan: null, paid: false }, 503);
      const order = await db
        .prepare(`SELECT plan, status FROM orders WHERE checkout_session_id = ?1 OR stripe_event_id = ?1`)
        .bind(grantSession)
        .first();
      if (!order) return json({ status: "pending", plan: null, paid: false });
      const status = ["active", "refunded", "canceled"].includes(order.status) ? order.status : "pending";
      return json({ status, plan: order.plan, paid: status !== "pending" });
    }
    const session = await currentSession(request, db);
    const starterReady = Boolean(paymentKey() && PRICE_FOR_TIER.starter && env.PAYMENT_INTRO_COUPON_ID && env.AUDD_API_TOKEN && db);
    if (!session) return json({ signed_in: false, plan: "free", scan_allowance: null, scans_used: 0, scans_remaining: null, renews_at: null, plans: PLAN_CATALOG }, 200, { "X-Starter-Ready": starterReady ? "1" : "0" });
    const plan = await planFor(env, db, session.user_id);
    return json({ signed_in: true, email: session.email, ...plan, plans: PLAN_CATALOG });
  }

  if (pathname === "/api/pay/portal" && method === "GET") {
    const session = await currentSession(request, db);
    if (!session) {
      if (!isBrowserCall(request)) return json({ error: "auth_required" }, 401);
      return browserRedirect(`/api/auth/google/start?next=${encodeURIComponent("/api/pay/portal")}`);
    }
    if (!paymentsReady(env)) return json({ error: "payment_not_connected" }, 503);
    const key = paymentKey();
    const customers = await stripeGet(key, `customers?email=${encodeURIComponent(session.email || "")}&limit=1`);
    const customer = customers?.data?.[0]?.id;
    if (!customer) return json({ error: "no_customer" }, 404);
    const origin = new URL(request.url).origin;
    const portal = await stripePost(key, "billing_portal/sessions", new URLSearchParams({ customer, return_url: `${origin}/pricing/` }));
    if (!portal?.url) return json({ error: "portal_failed" }, 502);
    return browserRedirect(portal.url);
  }

  // owner-accounts.md: Shipsite reads this on the live site to see what the
  // Worker charges with and which products are this site's. Facts only: the
  // ids are the ones this deploy pins in wrangler.toml for its environment.
  if (pathname === "/api/pay/status" && method === "GET") {
    const production = env.SHIPSITE_ENVIRONMENT === "production";
    const key = production ? env.PAYMENT_SECRET_KEY : env.PAYMENT_TEST_SECRET_KEY || env.PAYMENT_SECRET_KEY;
    const mode = key ? (/^(sk|rk)_live_/.test(key) ? "live" : "test") : production ? "live" : "test";
    return json({
      keysBound: Boolean(key),
      mode,
      project: env.SHIPSITE_PROJECT_ID || null,
      products: {
        starter: env.PRICE_STARTER || null,
        "starter-annual": env.PRICE_STARTER_ANNUAL || null,
        studio: env.PRICE_STUDIO || null,
        "studio-annual": env.PRICE_STUDIO_ANNUAL || null,
        "pack-5": env.PRICE_PACK_5 || null,
        "pack-25": env.PRICE_PACK_25 || null,
      },
    });
  }

  // --- Paid cloud scan (AudD recognition) ----------------------------------
  if (pathname === "/api/scan" && method === "POST") {
    const session = await currentSession(request, db);
    if (!session) return json({ error: "auth_required" }, 401);
    if (!env.AUDD_API_TOKEN) return json({ error: "audd_not_connected" }, 503);
    if (!(await d1Ready(db))) return json({ error: "database_unavailable" }, 503);
    const plan = await planFor(env, db, session.user_id);
    // Only signed-in buyers scan: a visitor with no paid order (or an over-the-limit
    // one) has no scan quota — contract error quota_exceeded, 402.
    if (plan.scan_allowance === null || (plan.scans_remaining !== null && plan.scans_remaining <= 0)) {
      return json({ error: "quota_exceeded" }, 402);
    }
    return evaluateAndRecord(request, env, db, session.user_id, plan, ctx);
  }

  if (pathname === "/api/scan/history" && method === "GET") {
    const session = await currentSession(request, db);
    if (!session) return json({ error: "auth_required" }, 401);
    if (!(await d1Ready(db))) return json({ scans: [] });
    const rows = await db
      .prepare(
        `SELECT id, matched, title, artist, album, song_link, created_at FROM scan_history
         WHERE user_id = ?1 ORDER BY id DESC LIMIT 100`,
      )
      .bind(session.user_id)
      .all();
    return json({ scans: rows.results ?? [] });
  }

  // --- The contact form ----------------------------------------------------
  // The measurement kit's own record (lib/shipsite-events.ts posts here on
  // every page view, tool step, export and selling-funnel mark). Flat props,
  // no ids beyond the kit's own anonymous session id.
  if (pathname === "/api/_site/events" && method === "POST") {
    if (!allowEvent(request)) return json({error: "rate_limited"}, 429);
    const body = await request.json().catch(() => null);
    const name = body?.name;
    if (typeof name !== "string" || !/^[a-z][a-z0-9_]{1,39}$/.test(name) || /^(purchase|refund)$/.test(name)) return json({error: "invalid_event"}, 400);
    if (!(await d1Ready(db))) return json({error: "database_unavailable"}, 503);
    await recordEvent(db, request, name, body.props, body.path);
    return new Response(null, { status: 204 });
  }

  if (pathname === "/api/_site/contact" && method === "POST") {
    let email = null;
    let message = null;
    let name = null;
    const type = request.headers.get("content-type") || "";
    try {
      if (type.includes("application/json")) {
        const body = await request.json();
        email = body.email ?? null;
        message = body.message ?? null;
        name = body.name ?? null;
      } else {
        const form = await request.formData();
        email = form.get("email");
        message = form.get("message");
        name = form.get("name");
      }
    } catch {
      return json({ error: "invalid_body" }, 400);
    }
    email = typeof email === "string" ? email.trim() : "";
    message = typeof message === "string" ? message.trim() : "";
    name = typeof name === "string" ? name.trim() : "";
    if (!email.includes("@") || email.length > 200 || message.length < 2 || message.length > 5000) {
      return json({ error: "invalid_fields" }, 400);
    }
    if (!(await d1Ready(db))) return json({ error: "database_unavailable" }, 503);
    const ip = request.headers.get("cf-connecting-ip") || "unknown";
    const ipHash = await sha256Hex(`${ip}:${env.SHIPSITE_PROJECT_ID || "ycc"}`);
    const recent = await db
      .prepare(`SELECT COUNT(*) AS n FROM shipsite_contact_messages WHERE ip_hash = ?1 AND created_at > datetime('now', '-${CONTACT_RATE_WINDOW}')`)
      .bind(ipHash)
      .first();
    if (Number(recent?.n ?? 0) >= CONTACT_RATE_LIMIT) return json({ error: "rate_limited" }, 429);
    const id = "msg_" + [...crypto.getRandomValues(new Uint8Array(8))]
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    await db
      .prepare("INSERT INTO shipsite_contact_messages (id, path, payload, ip_hash, created_at) VALUES (?1, ?2, ?3, ?4, ?5)")
      .bind(id, "/contact/", JSON.stringify({ name, email, message }), ipHash, new Date().toISOString())
      .run();
    return json({ ok: true });
  }

  return json({ error: "not_found" }, 404);
}
