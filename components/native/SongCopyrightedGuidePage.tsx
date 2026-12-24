// The "is a song copyrighted on YouTube" guide: the copy agent's words in
// content/check-if-a-song-is-copyrighted-on-youtube.json, set in the same
// family as the pre-upload guide — shared header, footer, sections, Points
// and FAQ. Its call to action sits in the section that sends the reader to
// the homepage checker (step 2), the moment they need it.
import { Faq, Points, Section, inline } from "../Layout";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import guide from "../../content/check-if-a-song-is-copyrighted-on-youtube.json";
import type { NativeRouteProps } from "./registry";

type GuideSection = { id: string; title: string; body?: string; items?: { title: string; body: string }[] };
const sections = guide.sections as GuideSection[];

export default function SongCopyrightedGuidePage({ route, config }: NativeRouteProps) {
  return (
    <>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main" className="ycc-guide">
        <div className="ss-container">
          <header className="ycc-page-head">
            <h1 className="text-display">{guide.h1}</h1>
            <p className="lead">{inline(guide.heroText)}</p>
            {route.lastModified ? (
              <p className="ycc-updated">
                Last updated: <time dateTime={route.lastModified}>{route.lastModified}</time>
              </p>
            ) : null}
          </header>
        </div>
        {sections.map(({ id, title, body, items }) => (
          <Section key={id} id={id} title={title}>
            {body
              ? body.split("\n\n").map((paragraph) => (
                  <p key={paragraph}>{inline(paragraph)}</p>
                ))
              : null}
            {items ? (
              <Points items={items.map((item) => ({
                title: item.title,
                text: item.body.includes("\n\n") ? (
                  <span className="ss-flow">
                    {item.body.split("\n\n").map((paragraph) => (
                      <span key={paragraph}>{inline(paragraph)}</span>
                    ))}
                  </span>
                ) : item.body,
              }))} />
            ) : null}
            {id === "step-2-precheck" && guide.ctas?.length ? (
              <p className="ycc-legal-ctas">
                {guide.ctas.map((cta) => (
                  <a key={cta.href} className={cta.primary ? "button ss-primary" : "button ss-secondary"} href={cta.href}>
                    {cta.label}
                  </a>
                ))}
              </p>
            ) : null}
          </Section>
        ))}
        {guide.faq?.length ? (
          <Section id="faq">
            <Faq items={guide.faq} />
          </Section>
        ) : null}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
