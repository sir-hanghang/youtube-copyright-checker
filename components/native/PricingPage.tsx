// The pricing page: the rate card. Three columns — the free check, the
// subscription plans (monthly / yearly toggle), the one-time scan packs —
// then the comparison table and the billing questions.
//
// Sales are paused for this site's free-first launch (runtimeRequirements
// publicSalesAllowed is false, checkout keys deferred), so the card carries
// prices and quotas, not checkout buttons. The day sales open, each row's
// data-product names the tier its checkout link charges (data-shipsite-
// checkout on the column's one call to action, per the credit-ladder rule).
import type { ReactNode } from "react";
import { Faq, Plans, PlanCard, Section, inline } from "../Layout";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { DataTable } from "./DataTable";
import type { PageContent } from "../../lib/content";
import type { Route, SiteConfig } from "../../lib/site-config";
import { uiStringsFor } from "../../lib/ui-strings";
import { PriceViewReporter } from "./PriceViewReporter";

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
  const starterCta = (content.ctas ?? []).find((cta) => cta.primary) ?? (content.ctas ?? [])[0];

  return (
    <>
      <SiteHeader config={config} currentPath={route.path} />
      <PriceViewReporter />
      <main id="main">
        <div className="ss-container">
          <header className="ycc-page-head">
            <h1>{content.h1}</h1>
            <p className="lead">{inline(content.heroText)}</p>
            <p className="ycc-ctas">
              {/* Sales paused: the free check is the primary action; the
                  paid CTA anchors down to the rate card, not to a checkout. */}
              <a className="button ss-primary" href={freeCta?.href ?? "/"}>{freeCta?.label}</a>
              <a className="button ss-secondary" href={starterCta?.href ?? "#plans"}>{starterCta?.label}</a>
            </p>
          </header>

          {plans ? (
            <Section id="plans" title={plans.title} lead={plans.body}>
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
                  <article className="ycc-plan-col" aria-label={t.colSubscription}>
                    <p className="ycc-plan-col-label">{t.colSubscription}</p>
                    <div className="ycc-plan-row" data-featured data-billing="month" data-shipsite-plan-option data-product="starter">
                      <h3>{starterMonth?.title}</h3>
                      <p className="ycc-price-line">
                        <span className="ycc-price-big">$2.50</span>
                        <s className="ycc-price-was">$5/mo</s>
                      </p>
                      <p className="ycc-plan-body">{starterMonth?.body}</p>
                    </div>
                    <div className="ycc-plan-row" data-billing="year" data-shipsite-plan-option data-product="starter-annual">
                      <h3>{starterYear?.title}</h3>
                      <p className="ycc-price-line">
                        <span className="ycc-price-big">$4.17/mo</span>
                      </p>
                      <p className="ycc-plan-body">{starterYear?.body}</p>
                    </div>
                    <div className="ycc-plan-row" data-billing="month" data-shipsite-plan-option data-product="studio">
                      <h3>{studioMonth?.title}</h3>
                      <p className="ycc-price-line">
                        <span className="ycc-price-big">$15/mo</span>
                      </p>
                      <p className="ycc-plan-body">{studioMonth?.body}</p>
                    </div>
                    <div className="ycc-plan-row" data-billing="year" data-shipsite-plan-option data-product="studio-annual">
                      <h3>{studioYear?.title}</h3>
                      <p className="ycc-price-line">
                        <span className="ycc-price-big">$12.50/mo</span>
                      </p>
                      <p className="ycc-plan-body">{studioYear?.body}</p>
                    </div>
                  </article>
                  <article className="ycc-plan-col" aria-label={t.colPacks}>
                    <p className="ycc-plan-col-label">{t.colPacks}</p>
                    <div className="ycc-plan-row" data-shipsite-plan-option data-product="pack-5">
                      <h3>5 scans</h3>
                      <p className="ycc-price-line">
                        <span className="ycc-price-big">$5</span>
                      </p>
                      <p className="ycc-price-note">$1.00 {t.perScanNote}</p>
                    </div>
                    <div className="ycc-plan-row" data-shipsite-plan-option data-product="pack-25">
                      <h3>25 scans</h3>
                      <p className="ycc-price-line">
                        <span className="ycc-price-big">$20</span>
                      </p>
                      <p className="ycc-price-note">$0.80 {t.perScanNote}</p>
                    </div>
                    <p className="ycc-plan-body">{packs?.body}</p>
                  </article>
                </Plans>
              </div>
              <p className="ycc-paused">{t.salesPausedNote}</p>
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
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
