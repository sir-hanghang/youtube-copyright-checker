// The 404 surface: a mistyped address lands on a styled page, not a blank
// frame. Static export emits it as 404.html, which the asset layer serves
// with status 404 (wrangler.toml's not_found_handling).
import { siteConfig } from "../lib/site-config";
import { uiStringsFor } from "../lib/ui-strings";
import { recipeStyles } from "../components/native/recipe-styles";
import { staticAssetHref } from "../lib/static-assets";

export default function NotFound() {
  const t = uiStringsFor(siteConfig.language);
  // This route does not go through PageRenderer, which stamps the site's
  // recipe sheet into <head> — without it the ycc-notfound rules never load
  // and the page's text runs the container's full 1128px (2026-12 repair).
  // Same contract as PageRenderer: link the cached file when its bytes are
  // these bytes, else inline the exact text.
  const recipeStylesHref = staticAssetHref(recipeStyles);
  return (
    <>
      {recipeStyles ? (recipeStylesHref
        ? <link rel="stylesheet" href={recipeStylesHref} />
        : <style data-shipsite-sheet="recipe" dangerouslySetInnerHTML={{ __html: recipeStyles }} />)
        : null}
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
    </>
  );
}
