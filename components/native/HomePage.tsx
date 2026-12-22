// The home page: the clearance desk. The tool is the first screen; the
// sections below answer how it works, what each source needs on file, a
// worked example, what the checker does not do, and the questions people ask
// first — then the page ends back at the check. Copy is content/home.json,
// rendered in its own order.
import type { ReactNode } from "react";
import { Closing, Faq, HeroTool, Points, Section, inline } from "../Layout";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { PreflightChecker } from "./PreflightChecker";
import { WORKED_EXAMPLE } from "./preflight-verdict";
import { DataTable } from "./DataTable";
import type { PageContent } from "../../lib/content";
import type { Route, SiteConfig } from "../../lib/site-config";
import { uiStringsFor } from "../../lib/ui-strings";

type PageProps = { route: Route; content: PageContent; config: SiteConfig };

export default function HomePage({ route, content, config }: PageProps): ReactNode {
  const t = uiStringsFor(config.language);
  const sections = content.sections ?? [];
  const byId = (id: string) => sections.find((section) => section.id === id);
  const notes = byId("sample-notes");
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
          {notes && (
            <div className="ss-set" id={notes.id}>
              <ul className="ss-points" data-columns="3">
                {[notes, ...(notes.items ?? [])].map((item, index) => (
                  <li key={item.title}>
                    <div className="ss-point">
                      <h2 className="ss-point-title">{item.title}</h2>
                      <p>{inline(item.body)}</p>
                      {index === 2 && (
                        <p data-shipsite-example-credit><a href={WORKED_EXAMPLE.trackHref} target="_blank" rel="noreferrer">“{WORKED_EXAMPLE.title}”</a> by {t.exampleCreator}. {t.exampleLicence}: <a href={WORKED_EXAMPLE.creditHref}>{WORKED_EXAMPLE.creditHref}</a></p>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </HeroTool>

        <div className="ycc-duo">
          <Section id="song-purchase" title="Does buying a song let me use it in a video?">
            <p>No. A music store receipt shows you bought a copy to listen to. It doesn’t show you can pair the song with video or use that particular recording.</p>
            <p>A stock library receipt can document a video licence. In the <a href="#worked-example">lost receipt example</a>, the editor needs to recover the licence or receipt and check that the terms cover monetized YouTube videos.</p>
            <p>A copyright song checker can’t grant those rights. Use this YouTube song copyright checker to see which documents you still need.</p>
          </Section>
          <Section id="store-receipt" title="What to select if you only have a store receipt">
            <ol className="ycc-beats">
              <li><strong>{t.sourceLabel}</strong><span>For a store download with no clear source of video rights, the closest match is “{t.sourceFoundOnline}”. Choose “{t.sourceStock}” only for a library track.</span></li>
              <li><strong>Written permission</strong><span>Choose “{t.writtenNo}” if the receipt has no video licence.</span></li>
              <li><strong>{t.monetizeLabel}</strong><span>Choose “{t.answerYes}” if you plan to monetize the video or “{t.answerNo}” if you don’t. Select “{t.checkReady}”.</span></li>
            </ol>
            <p>For the store download, either answer gives <strong>Evidence missing</strong>. Identify the track and its rights holders, then get written permission for your planned use before publishing. Otherwise, switch to a cleared library track.</p>
          </Section>
        </div>

        {how && checks ? (
          <div className="ycc-duo">
            <Section id={how.id} title={how.title}>
              <Points ordered items={(how.steps ?? []).map((step) => ({ title: step.title, text: step.body }))} />
            </Section>
            <Section id={checks.id} title={checks.title} lead={inline(checks.body)}>
              <div className="ycc-sticky">{checks.table ? <DataTable table={checks.table} /> : null}</div>
            </Section>
          </div>
        ) : null}

        {example ? (
          <Section
            id={example.id}
            title={example.title}
            lead={inline(example.body)}
            aside={
              <>
                <figure className="ycc-example-figure">
                  <img
                    src="/images/editing-desk.png"
                    alt="A video editor's desk: the project timeline on the screen with the track's licence saved as a printed page beside it"
                    width={960}
                    height={640}
                    loading="lazy"
                  />
                  <figcaption>The whole job on one desk: the video project, the track, and the licence document on file.</figcaption>
                </figure>
                <p className="ycc-example-note">
                  The verdict names the one missing item, here the receipt, so the fix is a single errand, not a research project.
                </p>
              </>
            }
          >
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
            <Points items={(limits.items ?? []).map((item) => ({ title: item.title, text: inline(item.body) }))} />
            <figure className="ycc-boundary">
              <div className="ycc-boundary-col">
                <p className="ycc-boundary-label">The document check</p>
                <ul>
                  <li>Your answers, on file</li>
                  <li>The verdict with its evidence</li>
                </ul>
              </div>
              <div className="ycc-boundary-edge" aria-hidden="true">→</div>
              <div className="ycc-boundary-col" data-edge>
                <p className="ycc-boundary-label">YouTube's own systems</p>
                <ul>
                  <li>Content ID's reference database</li>
                  <li>The claim or strike decision</li>
                </ul>
              </div>
              <figcaption>A document check, not a prediction: the preflight reads the papers; only YouTube's own systems decide.</figcaption>
            </figure>
          </Section>
        ) : null}

        {content.faq?.length ? (
          <Section id="faq">
            <Faq items={content.faq} />
            {route.lastModified ? (
              <p className="ycc-updated">
                Last updated: <time dateTime={route.lastModified}>{route.lastModified}</time>
              </p>
            ) : null}
          </Section>
        ) : null}

        {closing ? (
          <Closing
            id={closing.id}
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
