"use client";
// The owner's analytics tags, from lib/site-config.json (analyticsTags).
// Shipsite keeps that object current, so nothing here names a measurement id:
// every tag is read from the config, and the only addresses written down are
// the vendors' own bootstrap endpoints.
//
// The tags load on the production build only (NEXT_PUBLIC_BUILD_ENV=
// "production"): a preview or dev compile never measures anyone. The component
// renders nothing; a useEffect appends each configured tag's script to
// document.head after hydration, and the vendors' bootstrap code runs as
// ordinary JavaScript, never as injected script text.
import { useEffect } from "react";
import { siteConfig } from "../lib/site-config";

type AnalyticsTags = {
  ga4?: string;
  gtm?: string;
  clarity?: string;
  cloudflare?: string;
  plausible?: { src?: string; domain?: string };
};

export function Analytics(): null {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    const tags = siteConfig.analyticsTags as AnalyticsTags | undefined;
    if (!tags) return;
    const w = window as unknown as {
      __analyticsTagsLoaded?: boolean;
      dataLayer?: unknown[];
      gtag?: (...args: unknown[]) => void;
      clarity?: (...args: unknown[]) => void;
    };
    if (w.__analyticsTagsLoaded) return;
    w.__analyticsTagsLoaded = true;

    const addScript = (src: string, attrs: Array<[string, string]> = []) => {
      const script = document.createElement("script");
      script.src = src;
      script.async = true;
      for (const [name, value] of attrs) script.setAttribute(name, value);
      document.head.appendChild(script);
    };

    // Google Analytics 4 (analyticsTags.ga4).
    const ga4 = typeof tags.ga4 === "string" ? tags.ga4.trim() : "";
    if (ga4) {
      w.dataLayer = w.dataLayer || [];
      w.gtag = function gtag(...args: unknown[]) {
        w.dataLayer!.push(args);
      };
      w.gtag("js", new Date());
      w.gtag("config", ga4);
      addScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga4)}`);
    }

    // Google Tag Manager (analyticsTags.gtm).
    const gtm = typeof tags.gtm === "string" ? tags.gtm.trim() : "";
    if (gtm) {
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      addScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtm)}`);
    }

    // Microsoft Clarity (analyticsTags.clarity).
    const clarity = typeof tags.clarity === "string" ? tags.clarity.trim() : "";
    if (clarity) {
      w.clarity =
        w.clarity ||
        function clarity(...args: unknown[]) {
          const fn = w.clarity as unknown as { q?: unknown[] };
          (fn.q = fn.q || []).push(args);
        };
      addScript(`https://www.clarity.ms/tag/${encodeURIComponent(clarity)}`);
    }

    // Cloudflare Web Analytics (analyticsTags.cloudflare): the beacon token.
    const cloudflare = typeof tags.cloudflare === "string" ? tags.cloudflare.trim() : "";
    if (cloudflare) {
      addScript("https://static.cloudflareinsights.com/beacon.min.js", [
        ["data-cf-beacon", JSON.stringify({ token: cloudflare })],
      ]);
    }

    // Plausible (analyticsTags.plausible): the src comes from the config,
    // never written here; data-domain names the site it measures.
    const plausible = tags.plausible;
    if (plausible && typeof plausible.src === "string" && plausible.src.trim()) {
      const attrs: Array<[string, string]> = [];
      if (typeof plausible.domain === "string" && plausible.domain.trim()) {
        attrs.push(["data-domain", plausible.domain.trim()]);
      }
      addScript(plausible.src.trim(), attrs);
    }
  }, []);
  return null;
}
