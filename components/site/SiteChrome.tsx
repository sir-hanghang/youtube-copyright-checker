// The site's shared chrome. SiteHeader renders the skip link, the brand, the
// nav (aria-current on the active link) and the account area; SiteFooter
// renders the config's link groups and the smallprint. Words come from
// lib/ui-strings by key; links come from lib/site-config.
import type { ReactNode } from "react";
import { siteConfig } from "../../lib/site-config";
import { uiStringsFor } from "../../lib/ui-strings";
import { Brand, Footer, Header } from "../Layout";
import { AccountArea } from "../AccountArea";

function norm(path: string): string {
  const trimmed = path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
  return trimmed === "" ? "/" : trimmed;
}

export function SiteHeader({ path }: { path: string }): ReactNode {
  const t = uiStringsFor(siteConfig.language);
  const current = norm(path);
  return (
    <>
      <a className="ycc-skip" href="#main">{t.skipToContent}</a>
      <Header
        brand={
          <Brand
            name={siteConfig.brandName}
            logo={siteConfig.brandLogo ? <img src={siteConfig.brandLogo} alt="" width={26} height={26} /> : null}
          />
        }
        links={siteConfig.nav.map((link) => (
          <a key={link.href} href={link.href} aria-current={norm(link.href) === current ? "page" : undefined}>
            {link.label}
          </a>
        ))}
        actions={<AccountArea />}
        menuLabel={t.menuLabel}
      />
    </>
  );
}

export function SiteFooter(): ReactNode {
  const t = uiStringsFor(siteConfig.language);
  return (
    <Footer
      smallprint={
        <>
          <p>{t.footerCopyright.replace("{year}", String(new Date().getFullYear()))}</p>
          <p>{siteConfig.footerNote}</p>
        </>
      }
    >
      {(siteConfig.footerGroups ?? []).map((group) => (
        <div key={group.title} className="ycc-footer-group">
          <strong className="ycc-footer-title">{group.title}</strong>
          <ul>
            {group.links.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </Footer>
  );
}
