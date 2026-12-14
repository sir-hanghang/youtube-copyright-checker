// The legal pages' shared document layout: title and lede, then each policy
// section in the copy's own order (with its table where it carries one), and
// the page's calls to action. Each legal page renders this with its own
// content file; pages that drew differently never share a layout, and these
// four are drawn the same way by the plan.
import type { ReactNode } from "react";
import { Section, inline } from "../Layout";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { DataTable } from "./DataTable";
import type { PageContent } from "../../lib/content";
import type { Route, SiteConfig } from "../../lib/site-config";

type PageProps = { route: Route; content: PageContent; config: SiteConfig };

export function LegalDoc({ route, content, config }: PageProps): ReactNode {
  return (
    <>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main">
        <div className="ss-container">
          <article className="ycc-legal">
          <header className="ycc-legal-head">
            <h1 className="text-display">{content.h1}</h1>
            <p className="ycc-legal-lede">{inline(content.heroText)}</p>
            {route.lastModified ? (
              <p className="ycc-updated">
                Last updated: <time dateTime={route.lastModified}>{route.lastModified}</time>
              </p>
            ) : null}
          </header>
          {(content.sections ?? []).map((section) => (
            <Section key={section.id} id={section.id} title={section.title}>
              {section.body ? <p className="ycc-legal-body">{inline(section.body)}</p> : null}
              {section.table ? <DataTable table={section.table} /> : null}
            </Section>
          ))}
          {content.ctas?.length ? (
            <p className="ycc-legal-ctas">
              {content.ctas.map((cta) => (
                <a key={cta.href} className={cta.primary ? "button ss-primary" : "button ss-secondary"} href={cta.href}>
                  {cta.label}
                </a>
              ))}
            </p>
          ) : null}
          </article>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
