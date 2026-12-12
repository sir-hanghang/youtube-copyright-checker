// The selling funnel's one delegate, standing in beside its declaration (lib/shipsite-funnel.d.ts) until the
// platform's build materializes lib/shipsite-funnel.js from shared/selling-funnel.ts FUNNEL_RUNTIME_SOURCE: when
// that file lands it beats this directory in module resolution, so the platform's own copy takes over untouched.
// It reports paywall_shown and cta_click from the selling funnel's marks (components/Paywall.tsx's contract:
// data-shipsite-paywall with data-shipsite-moment, data-shipsite-offer, data-shipsite-variant, data-experiment/
// data-variant; its button data-shipsite-cta with the same tags, data-shipsite-checkout and data-product); the
// first install on a page wins.
export function installShipsiteFunnel(track) {
  if (typeof window === "undefined" || window.__shipsiteFunnel) return;
  window.__shipsiteFunnel = true;
  const shown = new WeakSet();
  const read = (el) => {
    const out = {};
    const moment = el.getAttribute("data-shipsite-moment");
    const offer = el.getAttribute("data-shipsite-offer");
    const variant = el.getAttribute("data-shipsite-variant");
    if (moment) out.moment = moment;
    if (offer) out.offer = offer;
    if (variant) out.variant = variant;
    return out;
  };
  const show = (el) => {
    if (shown.has(el)) return;
    shown.add(el);
    const out = read(el);
    const experiment = el.getAttribute("data-experiment");
    if (experiment) out.experiment = experiment;
    track("paywall_shown", out);
  };
  const io = typeof IntersectionObserver === "function"
    ? new IntersectionObserver((entries) => {
        for (const entry of entries) if (entry.isIntersecting) { show(entry.target); io.unobserve(entry.target); }
      })
    : null;
  const added = (node) => {
    if (!(node instanceof Element)) return;
    if (node.matches("[data-shipsite-paywall]")) { if (io) io.observe(node); else show(node); }
    node.querySelectorAll("[data-shipsite-paywall]").forEach((el) => { if (io) io.observe(el); else show(el); });
  };
  added(document.documentElement);
  new MutationObserver((changes) => {
    for (const change of changes) if (change.type === "childList") change.addedNodes.forEach(added);
  }).observe(document.documentElement, { subtree: true, childList: true });
  document.addEventListener("click", (event) => {
    const el = event.target?.closest?.("[data-shipsite-cta]");
    if (!el) return;
    track("cta_click", read(el));
  }, true);
}
