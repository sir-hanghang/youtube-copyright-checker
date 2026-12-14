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
