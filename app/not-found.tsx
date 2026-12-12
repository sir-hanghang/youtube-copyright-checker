// The 404 surface: a mistyped address lands on a styled page, not a blank
// frame. Static export emits it as 404.html, which the asset layer serves
// with status 404 (wrangler.toml's not_found_handling).
import { siteConfig } from "../lib/site-config";
import { uiStringsFor } from "../lib/ui-strings";

export default function NotFound() {
  const t = uiStringsFor(siteConfig.language);
  return (
    <main className="ss-container ycc-notfound">
      <p className="ycc-notfound-code">404</p>
      <h1>{t.notFoundTitle}</h1>
      <p>{t.notFoundBody}</p>
      <p>
        <a className="button primary ss-primary" href="/">
          {t.notFoundCta}
        </a>
      </p>
      <p className="ycc-notfound-small">{siteConfig.brandName}</p>
    </main>
  );
}
