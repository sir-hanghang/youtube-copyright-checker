// The pre-upload guide: the copy agent's words in content/check-music-before-upload.json,
// set in the site's shared sections (the same family as the About page), with the
// page's call to action at the end of its own section and the FAQ below.
import { Faq, Points, Section, inline } from "../Layout";
import { DataTable } from "./DataTable";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import guide from "../../content/check-music-before-upload.json";
import type { NativeRouteProps } from "./registry";

export default function CheckMusicGuidePage({ route, config }: NativeRouteProps) {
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
        {guide.sections.map(({ id, title, body, items, table, diagram }) => (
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
            {diagram ? (
              <figure className="ycc-boundary">
                <div className="ycc-boundary-col">
                  <p className="ycc-boundary-label">{diagram.left.label}</p>
                  <ul>
                    {diagram.left.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
                <div className="ycc-boundary-edge" aria-hidden="true">→</div>
                <div className="ycc-boundary-col" data-edge>
                  <p className="ycc-boundary-label">{diagram.right.label}</p>
                  <ul>
                    {diagram.right.points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
                <figcaption>{diagram.caption}</figcaption>
              </figure>
            ) : null}
            {table ? <DataTable table={table} /> : null}
            {id === "run-the-free-precheck" && guide.ctas?.length ? (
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
        <div className="ss-container">
          <p className="ycc-updated">
            Next step after the checklist:{" "}
            <a href="/check-if-a-song-is-copyrighted-on-youtube/">
              how to check if a song is copyrighted on YouTube
            </a>{" "}
            walks the three-way check — license info, claim-risk precheck, purchase receipt — before you edit.
          </p>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
