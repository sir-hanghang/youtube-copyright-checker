// The home page: the clearance desk. The tool is the first screen; the
// sections below answer how it works, what each source needs on file, a
// worked example, what the checker does not do, and the questions people ask
// first — then the page ends back at the check. Copy is content/home.json,
// rendered in its own order.
import type { ReactNode } from "react";
import { Cards, Closing, Faq, HeroTool, Points, Section, inline } from "../Layout";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { PreflightChecker } from "./PreflightChecker";
import { DataTable } from "./DataTable";
import type { PageContent } from "../../lib/content";
import type { Route, SiteConfig } from "../../lib/site-config";
import { uiStringsFor } from "../../lib/ui-strings";

type PageProps = { route: Route; content: PageContent; config: SiteConfig };

export default function HomePage({ route, content, config }: PageProps): ReactNode {
  const t = uiStringsFor(config.language);
  const sections = content.sections ?? [];
  const byId = (id: string) => sections.find((section) => section.id === id);
  const how = byId("how-it-works");
  const checks = byId("what-it-checks");
  const example = byId("worked-example");
  const limits = byId("limitations");
  const closing = byId("closing");
  const primaryCta = (content.ctas ?? []).find((cta) => cta.primary) ?? (content.ctas ?? [])[0];

  return (
    <>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main">
        <HeroTool title={content.h1} intro={inline(content.heroText)}>
          <PreflightChecker strings={t} />
        </HeroTool>

        {how && checks ? (
          <div className="ycc-duo">
            <Section id={how.id} title={how.title}>
              <Points ordered items={(how.steps ?? []).map((step) => ({ title: step.title, text: step.body }))} />
            </Section>
            <Section id={checks.id} title={checks.title}>
              <div className="ycc-sticky">{checks.table ? <DataTable table={checks.table} /> : null}</div>
            </Section>
          </div>
        ) : null}

        {example ? (
          <Section id={example.id} title={example.title} lead={inline(example.body)}>
            <ol className="ycc-beats">
              {(example.steps ?? []).map((step) => (
                <li key={step.title}>
                  <strong>{step.title}</strong>
                  <span>{inline(step.body)}</span>
                </li>
              ))}
            </ol>
          </Section>
        ) : null}

        {limits ? (
          <Section id={limits.id} title={limits.title} lead={inline(limits.body)}>
            <Cards>
              {(limits.items ?? []).map((item) => (
                <article key={item.title} className="ycc-card">
                  <h3>{item.title}</h3>
                  <p>{inline(item.body)}</p>
                </article>
              ))}
            </Cards>
          </Section>
        ) : null}

        {content.faq?.length ? (
          <Section id="faq">
            <Faq items={content.faq} />
          </Section>
        ) : null}

        {closing ? (
          <Closing
            id="get-started"
            title={closing.title}
            line={inline(closing.body)}
            action={
              <a className="button ss-primary" href={primaryCta?.href ?? "#checker"}>
                {primaryCta?.label ?? t.checkReady}
              </a>
            }
          />
        ) : null}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
