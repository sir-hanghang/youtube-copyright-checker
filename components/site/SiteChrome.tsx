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
import { AccountAreaView, useAccount } from "../AccountArea";

function norm(path: string): string {
  const trimmed = path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
  return trimmed === "" ? "/" : trimmed;
}

// The header's account slot. While the account is still being read — and if
// the read never answers — this is a real, same-origin link to the site's own
// sign-in start (/api/auth/google/start with this page as the returnTo): it
// is server-rendered, so it works from first paint, before any script runs,
// and a slow or failed /api/auth/config never leaves a disabled "Sign in"
// that ignores clicks (the owner's finding, 2026-12-13). Once the account is
// read, the kit's area takes over: its sign-in link on a configured
// deployment, its avatar and account menu when signed in, and its explicit
// "Sign-in coming soon" notice where Google keys are absent — never an
// indefinite silent disable.
function HeaderAccount({ fallbackPath }: { fallbackPath: string }): ReactNode {
  const account = useAccount();
  if (account.status !== "loading") return <AccountAreaView account={account} />;
  const returnTo = fallbackPath === "" ? "/" : fallbackPath;
  return (
    <a
      className="button ss-primary"
      href={`/api/auth/google/start?returnTo=${encodeURIComponent(returnTo)}`}
      data-shipsite-google-login="true"
    >
      Sign in
    </a>
  );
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
        actions={<HeaderAccount fallbackPath={current} />}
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
