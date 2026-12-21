// The preflight verdict engine: the rules the checker applies, as pure
// functions over the visitor's answers. No strings from lib/site-config, no
// rendering — the words come from lib/ui-strings by key, so the logic stays
// testable and the wording lives in one place.
import type { UiStringKey } from "../../lib/ui-strings";

export type SourceValue = "own" | "stock" | "creative_commons" | "found_online" | "unknown";
export type YesNo = "yes" | "no";

export interface PreflightAnswers {
  title: string;
  source: SourceValue;
  writtenTerms: YesNo;
  monetize: YesNo;
  public: YesNo;
}

export type VerdictKind = "keep" | "missing" | "replace";

export interface CheckLine {
  /** ui-strings key of the line's text. */
  textKey: UiStringKey;
  /** Where the visitor confirms or downloads it (a real source page). */
  href?: string;
  /** ui-strings key of the link's words. */
  linkKey?: UiStringKey;
}

export interface PreflightResult {
  kind: VerdictKind;
  whyKey: UiStringKey;
  onFileKeys: UiStringKey[];
  lines: CheckLine[];
}

/** Where the paperwork lives: the pages a visitor confirms a source at. */
export const SOURCE_LINKS = {
  claims: "https://support.google.com/youtube/answer/2797466",
  monetize: "https://support.google.com/youtube/answer/7101720",
  ccLicences: "https://creativecommons.org/licenses/",
  audioLibrary: "https://support.google.com/youtube/answer/3376882",
} as const;

/**
 * The rule desk. Public/private is the one lever that softens a verdict:
 * a video that is never public faces no public claim, so a replace verdict
 * downgrades to a cautious pass until the video goes public.
 */
export function evaluatePreflight(a: PreflightAnswers): PreflightResult {
  const privateVideo = a.public === "no";

  switch (a.source) {
    case "unknown": {
      if (privateVideo) {
        return { kind: "keep", whyKey: "keepWhyPrivate", onFileKeys: [], lines: [] };
      }
      return {
        kind: "replace",
        whyKey: "replaceWhy",
        onFileKeys: [],
        lines: [
          { textKey: "itemUnknownSwap", href: SOURCE_LINKS.audioLibrary, linkKey: "linkAudioLibrary" },
          { textKey: "itemUnknownIdentify", href: SOURCE_LINKS.claims, linkKey: "linkContentId" },
        ],
      };
    }
    case "found_online": {
      if (a.writtenTerms === "yes") {
        return { kind: "keep", whyKey: "keepWhyPermission", onFileKeys: ["onFilePermission"], lines: [] };
      }
      return {
        kind: "missing",
        whyKey: "missingWhy",
        onFileKeys: [],
        lines: [
          { textKey: "itemFoundIdentify", href: SOURCE_LINKS.claims, linkKey: "linkContentId" },
          { textKey: "itemFoundPermission", href: SOURCE_LINKS.claims, linkKey: "linkContentId" },
          { textKey: "itemFoundSwap", href: SOURCE_LINKS.audioLibrary, linkKey: "linkAudioLibrary" },
        ],
      };
    }
    case "own": {
      if (a.writtenTerms === "yes") {
        return { kind: "keep", whyKey: "keepWhyOwn", onFileKeys: ["onFileOwn"], lines: [] };
      }
      return {
        kind: "missing",
        whyKey: "missingWhy",
        onFileKeys: [],
        lines: [
          { textKey: "itemOwnProof", href: SOURCE_LINKS.claims, linkKey: "linkContentId" },
        ],
      };
    }
    case "stock": {
      if (a.writtenTerms === "yes") {
        return {
          kind: "keep",
          whyKey: "keepWhyStock",
          onFileKeys: a.monetize === "yes" ? ["onFileStock", "onFileStockUses"] : ["onFileStock"],
          lines: [],
        };
      }
      return {
        kind: "missing",
        whyKey: "missingWhy",
        onFileKeys: [],
        lines: [
          { textKey: "itemStockReceipt", href: SOURCE_LINKS.claims, linkKey: "linkContentId" },
          ...(a.monetize === "yes"
            ? [{ textKey: "itemStockMonetize" as UiStringKey, href: SOURCE_LINKS.monetize, linkKey: "linkMonetize" as UiStringKey }]
            : []),
        ],
      };
    }
    case "creative_commons": {
      if (a.writtenTerms === "yes") {
        return { kind: "keep", whyKey: "keepWhyCc", onFileKeys: ["onFileCc"], lines: [] };
      }
      return {
        kind: "missing",
        whyKey: "missingWhy",
        onFileKeys: [],
        lines: [
          { textKey: "itemCcLicence", href: SOURCE_LINKS.ccLicences, linkKey: "linkCc" },
          { textKey: "itemCcAttribution", href: SOURCE_LINKS.claims, linkKey: "linkContentId" },
          ...(a.monetize === "yes"
            ? [{ textKey: "itemCcMonetize" as UiStringKey, href: SOURCE_LINKS.ccLicences, linkKey: "linkCc" as UiStringKey }]
            : []),
        ],
      };
    }
  }
}

/** The first acceptance sample's values, which the tool opens filled with. */
export const PREFLIGHT_DEFAULTS: PreflightAnswers = {
  title: "",
  source: "stock",
  writtenTerms: "yes",
  monetize: "yes",
  public: "yes",
};

/** The tool's worked example: a real track whose paperwork is complete.
 * "Monkeys Spinning Monkeys" — Kevin MacLeod (incompetech.com), CC BY 4.0
 * (ISRC USUAN1400011); the composer's licence allows monetized YouTube videos
 * with this credit, so the check lands on Keep with the licence page on file. */
export const WORKED_EXAMPLE = {
  title: "Monkeys Spinning Monkeys",
  trackHref: "https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400011",
  creditHref: "https://creativecommons.org/licenses/by/4.0/",
  answers: {
    ...PREFLIGHT_DEFAULTS,
    title: "Monkeys Spinning Monkeys",
    source: "creative_commons",
    writtenTerms: "yes",
    monetize: "yes",
    public: "yes",
  } as PreflightAnswers,
};
