// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.
//
// The site's to write and extend: the starter ships it empty.

/** Every string the site's code uses, in the primary language. */
const primary = {
  // The chrome (header, footer, skip link).
  skipToContent: "Skip to content",
  menuLabel: "Menu",
  footerCopyright: "© {year} Youtube Copyright Checker. An independent site, not affiliated with YouTube or Google.",
  notFoundTitle: "That address does not check out",
  notFoundBody: "There is no page at this address. The licence checker is one click away.",
  notFoundCta: "Check a track instead",

  // The preflight checker (data-capability="preflight-verdict").
  deskLabel: "Pre-upload licence check",
  questionsLegend: "About the track",
  titleLabel: "Track title (optional)",
  titlePlaceholder: "e.g. Sunset Drive",
  sourceLabel: "Where does the track come from?",
  sourceOwn: "My own recording — I wrote and recorded it",
  sourceStock: "A paid stock or royalty-free library",
  sourceCreativeCommons: "Creative Commons or another free licence",
  sourceFoundOnline: "Found online — the source is unclear",
  sourceUnknown: "Not sure",
  writtenLabel: "Do you have the licence terms in writing (receipt, licence text or permission)?",
  writtenNo: "No, not yet",
  writtenYes: "Yes, in writing",
  monetizeLabel: "Will the video be monetized?",
  answerYes: "Yes",
  answerNo: "No",
  publicLabel: "Will the video be public on YouTube?",
  moreOptions: "More options",
  checkReady: "Check this track",
  checkNotReady: "Choose where the track came from",
  privacyNote: "Runs in your browser on your own device — nothing about your track or your answers is sent anywhere.",
  reset: "Start over",
  resultPending: "No check yet — answer the questions and press Check this track.",
  stampKeep: "Keep",
  stampMissing: "Evidence missing",
  stampReplace: "Replace",
  onFileLead: "Already on file",
  linesLead: "Still to clear",
  keepWhyStock: "Your answers match a licence that covers this upload. File the receipt and the licence's permitted uses with the project, so the answer still holds when you publish.",
  keepWhyOwn: "Your answers match a track you own outright. File the proof of originality with the project so the answer still holds when you publish.",
  keepWhyCc: "Your answers match a licence that covers this upload. File the licence text and your attribution wording with the project.",
  keepWhyPermission: "A rights holder's written permission is on file, and permission in writing covers this upload.",
  keepWhyPrivate: "A private or unlisted video faces no public claim the way a public upload does. If the video ever goes public, run this check again first.",
  missingWhy: "This use is plausibly fine, but the proof is not on file yet. Do not publish until every line below is ticked off.",
  replaceWhy: "There is no licence trail behind these answers. Swap the track for one you can document before the video goes up.",
  onFileHeading: "Evidence on file",
  missingHeading: "Still needed before you publish",
  onFileStock: "Licence or receipt from the library",
  onFileStockUses: "The licence's permitted uses, checked against monetized video",
  onFileOwn: "Proof the recording is original — project files, stems or session notes",
  onFileCc: "The licence text and your written attribution",
  onFilePermission: "The rights holder's written permission",
  itemStockReceipt: "Save the library licence or receipt where you can reach it again",
  itemStockMonetize: "Confirm the licence's permitted uses cover monetized YouTube videos",
  itemOwnProof: "Save proof the track is original — project files, stems or a dated session note",
  itemCcLicence: "Save the exact licence text from the track's page",
  itemCcAttribution: "Write the attribution line the licence asks for — title, creator and source link",
  itemCcMonetize: "Confirm the licence allows commercial use (CC BY and CC0 do; NC versions do not)",
  itemFoundIdentify: "Identify the track and find out who holds its rights",
  itemFoundPermission: "Get written permission from the rights holder before publishing",
  itemFoundSwap: "Or swap the track for one from a cleared library",
  itemUnknownSwap: "Pick a replacement from a cleared library instead",
  itemUnknownIdentify: "Or identify the track and get written permission before uploading",
  linkContentId: "How copyright claims work",
  linkMonetize: "YouTube's monetization rules",
  linkCc: "The Creative Commons licence versions",
  linkAudioLibrary: "Where cleared tracks come from",
  echoLabel: "Checked as:",
  echoWritten: "license terms in writing",
  echoMonetize: "monetized",
  echoPublic: "public",
  exampleAction: "Load a worked example",
  examplePrefix: "Worked example:",
  exampleCreator: "Kevin MacLeod (incompetech.com)",
  exampleLicence: "CC BY 4.0",

  // The contact form.
  contactFormLabel: "Write to the site's owner",
  contactNameLabel: "Your name (optional)",
  contactNamePlaceholder: "Alex Rivera",
  contactEmailLabel: "Your email, for the reply",
  contactEmailPlaceholder: "you@example.com",
  contactMessageLabel: "Your message",
  contactMessagePlaceholder: "What you are writing about — a verdict that looked wrong, a dead source link, a deletion request.",
  contactSend: "Send the message",
  contactSending: "Sending…",
  contactOk: "Message stored. The owner reads every message and replies by email.",
  contactError: "The message did not go through. Check the fields and try again.",
  contactRateLimited: "Too many messages from one connection just now — try again in a little while.",

  // The pricing rate card's own words.
  pricingMonthly: "Monthly",
  pricingYearly: "Yearly",
  colSubscription: "Subscription plans — scans reset each month",
  colPacks: "One-time scan packs — never expire",
  salesPausedNote: "Online sales are not open yet, so there is nothing to buy here. The checklist check runs complete and free meanwhile.",
  starterEntry: "Starter includes {count} cloud scans/month. New customers pay {intro} for the first month, then {regular}/month.",
  checkoutPlanCta: "Choose this plan",
  checkoutPackCta: "Buy this pack",
  firstMonthNote: "first month for new customers, then the regular price",
  billedYearlyNote: "billed yearly",
  saveNote: "save against monthly",
  perScanNote: "per scan",
  pricingFaqHeading: "Billing questions",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {
};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
