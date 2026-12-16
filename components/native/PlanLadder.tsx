"use client";
// The rate card's paid columns, per the credit-ladder rule: each column has
// ONE checkout link, and it buys the row the visitor picked. Every row is a
// real radio (roving tab stop, arrow keys, Enter/Space), the column's link
// moves onto the selected row, and the monthly/yearly toggle moves the
// subscription column between the two sets of rows: the column follows the
// toggle's period, renders only that period's rows as reachable plans (the
// other set sits hidden, out of the accessible tree), and its label and
// checkout link carry the active period and tier.
import { Fragment, useEffect, useState } from "react";
import type { ReactNode } from "react";

function offerId(product: string) {
  return product === "starter" ? "starter-intro" : product;
}

export type LadderRow = {
  product: string;
  title: string;
  priceBig: string;
  priceNote?: string;
  body?: string;
  /** On the subscription ladder: which period-toggle set the row belongs to. */
  billing?: "month" | "year";
};

export function LadderColumn({ label, featured, rows, defaultTier, ctaLabel, tail, periodNames }: {
  label?: string;
  featured?: boolean;
  rows: LadderRow[];
  defaultTier: string;
  /** The column's one call to action; its tier follows the selected row. */
  ctaLabel: string;
  tail?: ReactNode;
  /** On the subscription ladder: how each period reads, so the column's label
   * names the period that is showing ("Subscription plans (Yearly)"). */
  periodNames?: { month: string; year: string };
}) {
  const [tier, setTier] = useState(defaultTier);
  // The period is real state, not a CSS trick: the column renders only the
  // active period's rows as reachable plans and its label and checkout link
  // carry that period.
  const [period, setPeriod] = useState<"month" | "year">("month");
  useEffect(() => {
    // The Plans kit's monthly/yearly radios live outside this column; follow
    // them so the selection always sits in the set that is showing.
    const onPeriod = (event: Event) => {
      const input = event.target as HTMLInputElement | null;
      if (!input || input.name !== "ss-billing" || !input.value) return;
      const nextPeriod = input.value === "year" ? "year" : "month";
      setPeriod(nextPeriod);
      const current = rows.find((row) => row.product === tier);
      if (current?.billing && current.billing !== nextPeriod) {
        const next = rows.filter((row) => row.billing === nextPeriod)[
          rows.filter((row) => row.billing === current.billing).indexOf(current)
        ];
        if (next) setTier(next.product);
      }
    };
    document.addEventListener("change", onPeriod);
    return () => document.removeEventListener("change", onPeriod);
  }, [rows, tier]);
  // The rows the visitor can reach under the active period; the packs column
  // (no billing on its rows) is period-independent.
  const activeRows = rows.filter((row) => !row.billing || row.billing === period);
  const groupLabel = label && periodNames ? `${label} (${periodNames[period]})` : label;
  return (
    // The column is itself the group (one wrapping layer less, post-launch):
    // role, label and state sit on the article, the rows are its direct children.
    <article className="ycc-plan-col" role="radiogroup" aria-label={groupLabel} data-state={tier} data-period={period} data-featured={featured || undefined}>
      {/* data-state exposes selection changes so the platform watcher rescans CSS-switched prices. */}
      {rows.map((row) => {
          const selected = row.product === tier;
          const active = !row.billing || row.billing === period;
          if (!active) {
            // The other period's rows stay in the HTML (so the pre-hydration
            // CSS switch has something to show) but are out of the way: not
            // rendered as a radio, no markers, hidden from every visitor.
            return (
              <div key={row.product}
                className="ycc-plan-row"
                data-billing={row.billing}
                hidden
                aria-hidden="true"
                tabIndex={-1}
              >
                <h3>{row.title}</h3>
                <p className="ycc-price-line">
                  <span className="ycc-price-big">{row.priceBig}</span>
                  {row.priceNote ? <span className="ycc-price-note">{row.priceNote}</span> : null}
                </p>
                {row.body ? <p className="ycc-plan-body">{row.body}</p> : null}
              </div>
            );
          }
          return (
            <Fragment key={row.product}>
            <div
              role="radio"
              aria-checked={selected}
              tabIndex={selected ? 0 : -1}
              className="ycc-plan-row"
              data-billing={row.billing}
              data-billing-active={row.billing ? "" : undefined}
              data-shipsite-plan-option
              data-shipsite-paywall=""
              data-shipsite-moment="page"
              data-shipsite-offer={offerId(row.product)}
              data-product={row.product}
              data-selected={selected || undefined}
              onClick={() => setTier(row.product)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setTier(row.product);
                  return;
                }
                const direction = ["ArrowDown", "ArrowRight"].includes(event.key) ? 1 : ["ArrowUp", "ArrowLeft"].includes(event.key) ? -1 : 0;
                if (!direction) return;
                event.preventDefault();
                const index = activeRows.findIndex((candidate) => candidate.product === row.product);
                const next = activeRows[(index + direction + activeRows.length) % activeRows.length];
                setTier(next.product);
                (event.currentTarget.parentElement?.querySelector(`[data-product="${next.product}"]`) as HTMLElement | null)?.focus();
              }}
            >
              <h3>{row.title}</h3>
              <p className="ycc-price-line">
                <span className="ycc-price-big">{row.priceBig}</span>
                {row.priceNote ? <span className="ycc-price-note">{row.priceNote}</span> : null}
              </p>
              {row.body ? <p className="ycc-plan-body">{row.body}</p> : null}
            </div>
            {/* The column's ONE checkout link rides the selected row, so it
                always buys the tier the visitor picked and stays beside the
                selection (and on the first screen) on every width. */}
            {selected ? (
              <a
                className="button ss-primary ycc-checkout-cta"
                href={`/api/pay/checkout?plan=${tier}`}
                data-shipsite-checkout
                data-product={tier}
                data-shipsite-cta=""
                data-shipsite-moment="page"
                data-shipsite-offer={offerId(tier)}
              >
                {ctaLabel.replace("{tier}", row.title)}
              </a>
            ) : null}
            </Fragment>
          );
        })}
      {tail}
    </article>
  );
}

// Only promote direct checkout when both billing and cloud scans are connected.
export function StarterEntry({ enabled, lead, template, freeLabel, freeHref }: {
  enabled: boolean; lead: string; template: string;
  freeLabel?: string; freeHref: string;
}) {
  const [terms, setTerms] = useState("");
  const tier = "starter";
  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    fetch("/api/pay/plan", { signal: controller.signal })
      .then(response => response.ok && response.headers.get("X-Starter-Ready") === "1" ? response.json() : null)
      .then(data => {
        const plan = data?.plans?.[tier];
        if (data?.signed_in !== false || plan?.plan !== tier ||
            plan.scan_window !== "month" || !(plan.scan_allowance > 0) ||
            !(plan.intro_price_usd > 0 && plan.price_usd > plan.intro_price_usd)) return;
        const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });
        setTerms(template.replace("{count}", String(plan.scan_allowance))
          .replace("{intro}", usd.format(plan.intro_price_usd))
          .replace("{regular}", usd.format(plan.price_usd).replace(/\.00$/, "")));
      }).catch(() => { /* Keep the free path available offline. */ });
    return () => controller.abort();
  }, [enabled, template]);
  return <>
    <p className="lead">{lead}{terms && <> <span data-shipsite-paywall="" data-shipsite-moment="page"
      data-shipsite-offer={offerId(tier)} data-product={tier}>{terms}</span></>}</p>
    {/* The page's one Starter checkout lives on the subscription ladder below;
        here the offer terms carry the paywall attribution, the button is the
        free path. */}
    <p className="ycc-ctas">
      <a className="button ss-primary" href={freeHref}>{freeLabel}</a>
    </p>
  </>;
}
