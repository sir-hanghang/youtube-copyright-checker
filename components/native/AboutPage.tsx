import { Points, Section, inline } from "../Layout";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import about from "../../content/about.json";
import type { NativeRouteProps } from "./registry";

export default function AboutPage({ route, config }: NativeRouteProps) {
  return (
    <>
      <SiteHeader config={config} currentPath={route.path} />
      <main id="main">
        <div className="ss-container">
          <header className="ycc-page-head">
            <h1 className="text-display">{about.h1}</h1>
            <p className="lead">{about.heroText}</p>
          </header>
        </div>
        {about.sections.map(({ id, title, body, items }) => (
          <Section key={id} id={id} title={title}>
            {/* The flow figure spans the reading column under the prose it
                draws (column-void, post-launch): as an aside it left the
                section's short paragraph beside a mostly empty column. */}
            {id === "how-a-match-becomes-a-claim" && (
              <figure className="ycc-flow">
                <ol>
                  <li><strong>Upload</strong><span>the video goes live on the channel</span></li>
                  <li><strong>Reference files</strong><span>copyright owners supply them to YouTube</span></li>
                  <li><strong>Match</strong><span>Content ID recognises the recording</span></li>
                  <li><strong>Claim</strong><span>the owner can act on the matched upload</span></li>
                </ol>
                <figcaption>These four steps happen on YouTube; whether you have permission is settled by the track’s license before you upload.</figcaption>
              </figure>
            )}
            {body && body.split("\n\n").map((paragraph) => {
              const [before, after] = paragraph.split("{{lastUpdated}}");
              return (
                <p key={paragraph}>
                  {inline(before)}
                  {after !== undefined && <><time dateTime={route.lastModified}>{route.lastModified}</time>{inline(after)}</>}
                </p>
              );
            })}
            {items && <Points items={items.map((item) => ({ title: item.title, text: item.body }))} />}
          </Section>
        ))}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
