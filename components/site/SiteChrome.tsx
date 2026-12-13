// The site's shared chrome. SiteHeader renders the skip link, the brand and
// the nav (aria-current on the active link); SiteFooter renders the config's
// link groups and the smallprint. Words come from lib/ui-strings by key; links
// come from the config prop — a client component never imports lib/site-config.
// This site sells and signs in: the header's actions slot carries the
// platform kit's account component (Sign in with Google, then the avatar and
// the account menu). The Header kit keeps the actions on the row when the
// screen is narrow, so no separate phone-menu list is needed here.
"use client";
import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import type { SiteConfig } from "../../lib/site-config";
import { uiStringsFor } from "../../lib/ui-strings";
import { Brand, Footer, Header } from "../Layout";
import { AccountArea } from "../AccountArea";

function norm(path: string): string {
  const trimmed = path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
  return trimmed === "" ? "/" : trimmed;
}

export function SiteHeader({ config, currentPath }: { config: SiteConfig; currentPath?: string }): ReactNode {
  const pathname = usePathname();
  const t = uiStringsFor(config.language);
  const current = norm(currentPath ?? pathname ?? "/");
  return (
    <>
      <a className="ycc-skip" href="#main">{t.skipToContent}</a>
      <Header
        brand={
          <Brand
            name={config.brandName}
            logo={config.brandLogo ? <img src={config.brandLogo} alt="" className="brand-logo" width={26} height={26} /> : null}
          />
        }
        links={config.nav.map((link) => (
          <a key={link.href} href={link.href} aria-current={norm(link.href) === current ? "page" : undefined}>
            {link.label}
          </a>
        ))}
        menuLabel={t.menuLabel}
        actions={<AccountArea />}
      />
    </>
  );
}

export function SiteFooter({ config }: { config: SiteConfig }): ReactNode {
  const t = uiStringsFor(config.language);
  return (
    <Footer
      smallprint={
        <>
          <p>{t.footerCopyright.replace("{year}", String(new Date().getFullYear()))}</p>
          <p>{config.footerNote}</p>
        </>
      }
    >
      {(config.footerGroups ?? []).map((group) => (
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
