// The contact page: the form is where the eye lands (the page's one way to
// reach the owner), with what to write beside it and what the site cannot
// help with below. Copy is content/contact.json.
import type { ReactNode } from "react";
import { Points, Section, inline } from "../Layout";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { ContactForm } from "./ContactForm";
import type { PageContent } from "../../lib/content";
import type { Route, SiteConfig } from "../../lib/site-config";
import { uiStringsFor } from "../../lib/ui-strings";

type PageProps = { route: Route; content: PageContent; config: SiteConfig };

export default function ContactPage({ route, content, config }: PageProps): ReactNode {
  const t = uiStringsFor(config.language);
  const sections = content.sections ?? [];
  const [whatToWrite, limits] = sections;

  return (
    <>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main">
        <div className="ss-container">
          <header className="ycc-page-head">
            <h1 className="text-display">{content.h1}</h1>
            <p className="lead">{inline(content.heroText)}</p>
          </header>
          <div className="ycc-duo ycc-contact-duo">
            <section className="ycc-form-card" aria-label={t.contactFormLabel}>
              <h2>{t.contactFormLabel}</h2>
              <ContactForm strings={t} />
            </section>
            {whatToWrite ? (
              <Section id={whatToWrite.id} title={whatToWrite.title} lead={whatToWrite.body}>
                <Points items={(whatToWrite.items ?? []).map((item) => ({ title: item.title, text: item.body }))} />
              </Section>
            ) : null}
          </div>
        </div>
        {limits ? (
          <Section id={limits.id} title={limits.title} lead={limits.body}>
            <Points items={(limits.items ?? []).map((item) => ({ title: item.title, text: item.body }))} />
          </Section>
        ) : null}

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
