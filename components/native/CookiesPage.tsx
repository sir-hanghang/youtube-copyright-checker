// /cookies/ — the cookie policy, rendered from content/cookies.json.
import type { ReactNode } from "react";
import { LegalDoc } from "./LegalDoc";
import type { PageContent } from "../../lib/content";
import type { Route, SiteConfig } from "../../lib/site-config";

export default function CookiesPage(props: { route: Route; content: PageContent; config: SiteConfig }): ReactNode {
  return <LegalDoc {...props} />;
}
