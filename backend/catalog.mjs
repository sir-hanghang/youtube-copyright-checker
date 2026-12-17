// The tier catalog, straight from the pricing contract: what each tier
// gives, per tier, so a client (or QA) reads the entitlements directly —
// and so the pricing page renders its prices from this one record rather
// than from page-local literals. Selling is live: checkout charges exactly
// these tiers, at the page's prices, the intro offer on Starter monthly
// included.
export const PLAN_CATALOG = {
  free: { plan: "free", price_usd: 0, scan_allowance: null, scan_window: null, entitlements: ["Full pre-flight checklist on your own device", "No sign-in, nothing leaves the browser"] },
  starter: { plan: "starter", price_usd: 5, intro_price_usd: 2.5, annual_price_usd: 50, scan_allowance: 15, scan_window: "month", entitlements: ["15 cloud scans a month", "A verdict per track: cleared, replace, or the exact evidence to add"] },
  "starter-annual": { plan: "starter-annual", price_usd: 50, monthly_equiv_usd: 4.17, scan_allowance: 15, scan_window: "month", entitlements: ["15 cloud scans a month, billed once a year", "Two months free against the monthly price"] },
  studio: { plan: "studio", price_usd: 15, annual_price_usd: 150, scan_allowance: 50, scan_window: "month", entitlements: ["50 cloud scans a month", "For release pipelines: check a whole batch before upload day"] },
  "studio-annual": { plan: "studio-annual", price_usd: 150, monthly_equiv_usd: 12.5, scan_allowance: 50, scan_window: "month", entitlements: ["50 cloud scans a month, billed once a year", "Two months free against the monthly price"] },
  "pack-5": { plan: "pack-5", price_usd: 5, per_scan_usd: 1, scan_allowance: 5, scan_window: null, entitlements: ["5 cloud scans that never expire"] },
  "pack-25": { plan: "pack-25", price_usd: 20, per_scan_usd: 0.8, scan_allowance: 25, scan_window: null, entitlements: ["25 cloud scans that never expire"] },
};
