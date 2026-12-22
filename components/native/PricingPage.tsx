// The pricing page: the rate card. Starter first (the entry offer), then the
// free check, the rest of the subscription plans (monthly / yearly toggle),
// the one-time scan packs — then the comparison table and the billing questions.
//
// Selling is live: per the credit-ladder rule each paid column has ONE
// checkout link (data-shipsite-checkout) and the selected row
// (data-shipsite-plan-option) names the tier it charges; the monthly/yearly
// toggle switches the subscription column between the two sets of rows for
// real, only the active period's rows are reachable plans, and the column's
// label and checkout link carry that period.
import type { ReactNode } from "react";
import { Faq, Plans, PlanCard, Section, inline } from "../Layout";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { DataTable } from "./DataTable";
import { LadderColumn, StarterEntry } from "./PlanLadder";
import { PLAN_CATALOG } from "../../backend/catalog.mjs";
import type { PageContent } from "../../lib/content";
import type { Route, SiteConfig } from "../../lib/site-config";
import { uiStringsFor } from "../../lib/ui-strings";
import { PriceViewReporter } from "./PriceViewReporter";
import { WeeklyResults } from "./WeeklyResults";

type PageProps = { route: Route; content: PageContent; config: SiteConfig };

// Card prices render from the one plan record checkout charges
// (backend/catalog.mjs): the intro price and the regular monthly price on
// Starter, so the page can never drift from what the Worker bills.
const usd = (n: number) => `$${Number.isInteger(n) ? n : n.toFixed(2)}`;

export default function PricingPage({ route, content, config }: PageProps): ReactNode {
  const t = uiStringsFor(config.language);
  const sections = content.sections ?? [];
  const byId = (id: string) => sections.find((section) => section.id === id);
  const plans = byId("plans");
  const comparison = byId("comparison");
  const items = plans?.items ?? [];
  const [free, starterMonth, starterYear, studioMonth, studioYear, packs] = items;
  const freeCta = (content.ctas ?? []).find((cta) => !cta.primary) ?? (content.ctas ?? [])[0];

  return (
    <>
      <SiteHeader config={config} currentPath={route.path} />
      <PriceViewReporter />
      <main id="main" data-ycc-pricing="">
        <div className="ss-container">
          <header className="ycc-page-head">
            <h1 className="text-display">{content.h1}</h1>
            <StarterEntry enabled={config.publicSalesAllowed === true}
              lead={content.heroText ?? ""} template={t.starterEntry}
              freeLabel={freeCta?.label} freeHref={freeCta?.href ?? "/"} />
          </header>
        </div>

        {plans ? (
            <Section id="plans" title={plans.title}>
              <div className="ycc-rate-wrap">
                <Plans periods={{ month: t.pricingMonthly, year: t.pricingYearly }} defaultPeriod="month">
                  <PlanCard
                    billing="month"
                    featured
                    name={starterMonth?.title ?? "Starter"}
                    price={usd(PLAN_CATALOG.starter.intro_price_usd)}
                    terms={<span data-shipsite-paywall="" data-product="starter" data-shipsite-moment="page" data-shipsite-offer="starter-intro">{`for your first month, then ${usd(PLAN_CATALOG.starter.price_usd)}/month`}</span>}
                    action={
                      <a className="button ss-primary" href="/api/pay/checkout?plan=starter" data-shipsite-checkout data-shipsite-cta="" data-product="starter" data-shipsite-moment="page" data-shipsite-offer="starter-intro">
                        {t.checkoutPlanCta.replace("{tier}", starterMonth?.title ?? "Starter")}
                      </a>
                    }
                  >
                    <p className="ycc-plan-body">{starterMonth?.body}</p>
                  </PlanCard>
                  <PlanCard
                    name={free?.title ?? "Free"}
                    price="$0"
                    action={
                      <a className="button ss-secondary" href="/">{freeCta?.label}</a>
                    }
                  >
                    <p className="ycc-plan-body">{free?.body}</p>
                  </PlanCard>
                  <PlanCard
                    billing="year"
                    name={starterYear?.title ?? "Starter yearly"}
                    price="$4.17/mo"
                    terms={<span data-shipsite-paywall="" data-product="starter-annual" data-shipsite-moment="page" data-shipsite-offer="starter-annual">{`$0.28 ${t.perScanNote}`}</span>}
                    action={
                      <a className="button ss-primary" href="/api/pay/checkout?plan=starter-annual" data-shipsite-checkout data-shipsite-cta="" data-product="starter-annual" data-shipsite-moment="page" data-shipsite-offer="starter-annual">
                        {t.checkoutPlanCta.replace("{tier}", starterYear?.title ?? "Starter yearly")}
                      </a>
                    }
                  >
                    <p className="ycc-plan-body">{starterYear?.body}</p>
                  </PlanCard>
                  <PlanCard
                    billing="month"
                    name={studioMonth?.title ?? "Studio"}
                    price="$15/mo"
                    terms={<span data-shipsite-paywall="" data-product="studio" data-shipsite-moment="page" data-shipsite-offer="studio">{`$0.30 ${t.perScanNote}`}</span>}
                    action={
                      <a className="button ss-primary" href="/api/pay/checkout?plan=studio" data-shipsite-checkout data-shipsite-cta="" data-product="studio" data-shipsite-moment="page" data-shipsite-offer="studio">
                        {t.checkoutPlanCta.replace("{tier}", studioMonth?.title ?? "Studio")}
                      </a>
                    }
                  >
                    <p className="ycc-plan-body">{studioMonth?.body}</p>
                  </PlanCard>
                  <PlanCard
                    billing="year"
                    name={studioYear?.title ?? "Studio yearly"}
                    price="$12.50/mo"
                    terms={<span data-shipsite-paywall="" data-product="studio-annual" data-shipsite-moment="page" data-shipsite-offer="studio-annual">{`$0.25 ${t.perScanNote}`}</span>}
                    action={
                      <a className="button ss-primary" href="/api/pay/checkout?plan=studio-annual" data-shipsite-checkout data-shipsite-cta="" data-product="studio-annual" data-shipsite-moment="page" data-shipsite-offer="studio-annual">
                        {t.checkoutPlanCta.replace("{tier}", studioYear?.title ?? "Studio yearly")}
                      </a>
                    }
                  >
                    <p className="ycc-plan-body">{studioYear?.body}</p>
                  </PlanCard>
                  <LadderColumn
                    label={t.colPacks}
                    ctaLabel={t.checkoutPackCta}
                    defaultTier="pack-5"
                    rows={[
                      { product: "pack-5", title: "5 scans", priceBig: "$5", priceNote: `one-time: $1.00 ${t.perScanNote}` },
                      { product: "pack-25", title: "25 scans", priceBig: "$20", priceNote: `$0.80 ${t.perScanNote}` },
                    ]}
                    tail={<p className="ycc-plan-body">{packs?.body}</p>}
                  />
                </Plans>
              </div>
              {plans.body ? <p className="ycc-manage">{plans.body}</p> : null}
              <WeeklyResults />
              <p className="ycc-manage">
                Cancel any time from your account and keep the plan to the end of what you paid for. If a scan
                ever fails, you claim it through the{" "}
                <a href="/contact/">contact form</a> with the track and roughly when it happened; the full{" "}
                <a href="/refund/">refund and cancellation terms</a> spell out the rest.
              </p>
              <p className="ycc-manage">
                Already have a subscription?{" "}
                <a href="/api/pay/portal" data-shipsite-billing-portal="true">Manage your subscription</a>
                , cancel or change your plan any time in the billing portal.
              </p>
            </Section>
          ) : null}

          {comparison?.table ? (
            <Section id={comparison.id} title={comparison.title} lead={comparison.body}>
              <DataTable table={comparison.table} />
            </Section>
          ) : null}

          {content.faq?.length ? (
            <Section id="faq">
              <Faq items={content.faq} />
            </Section>
          ) : null}

          {/* The rate card carries a date: visitors judge prices against when
              they were checked, the same marker the home page shows. */}
          {route.lastModified ? (
            <div className="ss-container">
              <p className="ycc-updated">
                Last updated: <time dateTime={route.lastModified}>{route.lastModified}</time>
              </p>
            </div>
          ) : null}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
