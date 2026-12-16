// The pricing page: the rate card. Three columns — the free check, the
// subscription plans (monthly / yearly toggle), the one-time scan packs —
// then the comparison table and the billing questions.
//
// Selling is live: per the credit-ladder rule each paid column has ONE
// checkout link (data-shipsite-checkout) and the selected row
// (data-shipsite-plan-option) names the tier it charges; the monthly/yearly
// toggle switches the subscription column between the two sets of rows for
// real — only the active period's rows are reachable plans, and the column's
// label and checkout link carry that period.
import type { ReactNode } from "react";
import { Faq, Plans, PlanCard, Section, inline } from "../Layout";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { DataTable } from "./DataTable";
import { LadderColumn, StarterEntry } from "./PlanLadder";
import type { PageContent } from "../../lib/content";
import type { Route, SiteConfig } from "../../lib/site-config";
import { uiStringsFor } from "../../lib/ui-strings";
import { PriceViewReporter } from "./PriceViewReporter";
import { WeeklyResults } from "./WeeklyResults";

type PageProps = { route: Route; content: PageContent; config: SiteConfig };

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
                    name={free?.title ?? "Free"}
                    price="$0"
                    action={
                      <a className="button ss-secondary" href="/">{freeCta?.label}</a>
                    }
                  >
                    <p className="ycc-plan-body">{free?.body}</p>
                  </PlanCard>
                  <LadderColumn
                    label={t.colSubscription}
                    featured
                    ctaLabel={t.checkoutPlanCta}
                    defaultTier="starter"
                    rows={[
                      { product: "starter", billing: "month", title: starterMonth?.title ?? "Starter", priceBig: "$2.50", priceNote: `for your first month, then $0.33 ${t.perScanNote}`, body: starterMonth?.body },
                      { product: "starter-annual", billing: "year", title: starterYear?.title ?? "Starter yearly", priceBig: "$4.17/mo", priceNote: `$0.28 ${t.perScanNote}`, body: starterYear?.body },
                      { product: "studio", billing: "month", title: studioMonth?.title ?? "Studio", priceBig: "$15/mo", priceNote: `$0.30 ${t.perScanNote}`, body: studioMonth?.body },
                      { product: "studio-annual", billing: "year", title: studioYear?.title ?? "Studio yearly", priceBig: "$12.50/mo", priceNote: `$0.25 ${t.perScanNote}`, body: studioYear?.body },
                    ]}
                    periodNames={{ month: t.pricingMonthly, year: t.pricingYearly }}
                  />
                  <LadderColumn
                    label={t.colPacks}
                    ctaLabel={t.checkoutPackCta}
                    defaultTier="pack-5"
                    rows={[
                      { product: "pack-5", title: "5 scans", priceBig: "$5", priceNote: `one-time — $1.00 ${t.perScanNote}` },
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
                {" "}— cancel or change your plan any time in the billing portal.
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
