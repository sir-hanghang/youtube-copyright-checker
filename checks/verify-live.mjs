// The site's own real-use gate. Runs against the deployed URL (SHIPSITE_URL)
// in Chromium and WebKit (SHIPSITE_BROWSER picks the engine) and drives every
// control a visitor can use: the pre-flight checker's full verdict matrix,
// its reset, the header and footer navigation, the phone menu, and the
// contact form against the live Worker. No downloads and no share links
// exist on this site, so none are checked. Exits 0 only when everything
// passed, and prints one VERIFY_LIVE line at the end.
import { chromium, webkit } from "playwright";

const base = (process.env.SHIPSITE_URL || "http://localhost:4173").replace(/\/$/, "");
const engine = process.env.SHIPSITE_BROWSER === "webkit" ? webkit : chromium;
const ALL_PAGES = ["/", "/pricing/", "/contact/", "/privacy/", "/terms/", "/cookies/", "/refund/"];

const controls = [];
const overflow = [];
const consoleErrors = [];
const failedRequests = [];
const failures = [];

function record(name, ok, detail) {
  controls.push({ name, ok, detail: String(detail).slice(0, 160) });
  if (!ok) failures.push(`${name}: ${detail}`);
}

function watch(page, tag) {
  page.on("console", (message) => {
    const text = message.text();
    if (message.type() === "error" && !text.includes("[Report Only]") && !text.includes("delivered in report-only mode")) {
      consoleErrors.push(`${tag}: ${text.slice(0, 200)}`);
    }
  });
  page.on("requestfailed", (request) => {
    if (new URL(request.url()).origin === new URL(base).origin) {
      failedRequests.push(`${tag}: ${request.url()} ${request.failure()?.errorText}`);
    }
  });
  page.on("response", (response) => {
    if (response.status() >= 400 && new URL(response.url()).origin === new URL(base).origin) {
      failedRequests.push(`${tag}: ${response.status()} ${response.url()}`);
    }
  });
}

// The verdict matrix, mirrored from the rule desk in
// components/native/preflight-verdict.ts. Defaults: monetize yes, public yes.
const CASES = [
  { name: "keep-stock", source: "stock", terms: "yes", stamp: "Keep", kind: "keep" },
  { name: "missing-stock-receipt", source: "stock", terms: "no", stamp: "Evidence missing", kind: "missing" },
  { name: "keep-cc", source: "creative_commons", terms: "yes", stamp: "Keep", kind: "keep" },
  { name: "missing-cc", source: "creative_commons", terms: "no", stamp: "Evidence missing", kind: "missing", not: "Keep" },
  { name: "keep-own", source: "own", terms: "yes", stamp: "Keep", kind: "keep" },
  { name: "missing-own-proof", source: "own", terms: "no", stamp: "Evidence missing", kind: "missing" },
  { name: "keep-found-permission", source: "found_online", terms: "yes", stamp: "Keep", kind: "keep" },
  { name: "missing-found", source: "found_online", terms: "no", stamp: "Evidence missing", kind: "missing" },
  { name: "replace-unknown", source: "unknown", stamp: "Replace", kind: "replace", not: "Keep" },
  { name: "keep-unknown-private", source: "unknown", public: "no", stamp: "Keep", kind: "keep" },
  { name: "missing-stock-no-monetize", source: "stock", terms: "no", monetize: "no", stamp: "Evidence missing", kind: "missing" },
  { name: "keep-cc-monetize", source: "creative_commons", terms: "yes", monetize: "yes", stamp: "Keep", kind: "keep" },
];

async function runCase(page, testCase) {
  const source = testCase.source;
  const terms = testCase.terms ?? "no";
  const monetize = testCase.monetize ?? "yes";
  const pub = testCase.public ?? "yes";
  await page.selectOption("#ycc-source", source);
  await page.selectOption("#ycc-terms", terms);
  await page.selectOption("#ycc-monetize", monetize);
  await page.selectOption("#ycc-public", pub);
  await page.locator("button[data-jtbd-action]").click();
  const stamp = page.locator("[data-tool-output] .verdict-stamp");
  await stamp.waitFor({ state: "visible", timeout: 5000 });
  const word = (await stamp.textContent())?.trim();
  const kindClass = await stamp.getAttribute("class");
  const ok = word === testCase.stamp && !(testCase.not && word === testCase.not) &&
    ((testCase.kind === "replace" && kindClass.includes("replace")) ||
      (testCase.kind === "missing" && kindClass.includes("missing")) ||
      (testCase.kind === "keep" && !kindClass.includes("replace") && !kindClass.includes("missing")));
  record(`preflight ${testCase.name}`, ok, `stamp="${word}"`);
}

async function driveTool(page, tag) {
  await page.goto(`${base}/`, { waitUntil: "load" });
  const title = page.locator("#ycc-title");
  await title.fill("My video's background track");
  for (const testCase of CASES) {
    await runCase(page, testCase);
  }
  // The result carries a real source link when evidence is missing.
  await page.selectOption("#ycc-source", "own");
  await page.selectOption("#ycc-terms", "no");
  await page.locator("button[data-jtbd-action]").click();
  const sourceLink = page.locator("[data-tool-output] .ycc-lines a").first();
  const href = await sourceLink.getAttribute("href");
  record(`${tag} result cites a source page`, Boolean(href && href.startsWith("https://")), `href=${href}`);

  // Reset returns the tool to its empty state.
  await page.locator(".ycc-reset").click();
  const state = await page.locator("section#checker").getAttribute("data-state");
  const emptyVisible = await page.locator(".ycc-result-empty").isVisible();
  record(`${tag} reset clears the verdict`, state === "idle" && emptyVisible, `state=${state} empty=${emptyVisible}`);

  // The worked example fills every input and lands its verdict in one press,
  // and its credit names the real track it uses.
  await page.locator("[data-shipsite-example]").click();
  const exampleTitle = await page.locator("#ycc-title").inputValue();
  const exampleStamp = (await page.locator("[data-tool-output] .verdict-stamp").textContent())?.trim();
  const credit = ((await page.locator("[data-shipsite-example-credit]").textContent()) ?? "").trim();
  const exampleOk =
    exampleTitle.includes("Monkeys Spinning Monkeys") &&
    exampleStamp === "Keep" &&
    credit.includes("Kevin MacLeod") &&
    credit.includes("CC BY 4.0");
  record(`${tag} worked example fills every input`, exampleOk, `title="${exampleTitle}" stamp="${exampleStamp}"`);
  await page.locator(".ycc-reset").click();

  // Submit with Enter as well as with the click.
  await page.selectOption("#ycc-source", "stock");
  await page.locator("#ycc-title").press("Enter");
  const enterStamp = await page.locator("[data-tool-output] .verdict-stamp").textContent();
  record(`${tag} Enter submits the check`, enterStamp?.trim() === "Keep", `stamp="${enterStamp?.trim()}"`);
}

async function checkOverflow(page, tag) {
  const width = page.viewportSize()?.width ?? 1440;
  for (const path of ALL_PAGES) {
    await page.goto(`${base}${path}`, { waitUntil: "load" });
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    if (scrollWidth > width + 1) overflow.push(`${tag} ${path} scrollWidth=${scrollWidth} > ${width}`);
  }
  record(`${tag} no page overflows`, overflow.filter((line) => line.startsWith(tag)).length === 0, overflow.join("; ") || "all fit");
}

async function driveChrome(page, tag) {
  // Header navigation: every top-level page opens from the header or footer.
  await page.goto(`${base}/`, { waitUntil: "load" });
  const headerLinks = await page.locator("header a[href^='/']").evaluateAll((as) =>
    as.map((a) => ({ href: a.getAttribute("href"), text: a.textContent?.trim() })).filter((l) => l.href && l.href !== "#")
  );
  record(`${tag} header has links`, headerLinks.length >= 3, JSON.stringify(headerLinks.map((l) => l.text)));
  for (const link of headerLinks.slice(0, 6)) {
    await page.goto(`${base}${link.href}`, { waitUntil: "load" });
    record(`${tag} header link ${link.href}`, page.url().includes(link.href), page.url());
  }
  // Footer: the legal pages are reachable from the footer.
  await page.goto(`${base}/`, { waitUntil: "load" });
  const footerHrefs = await page.locator("footer a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  for (const needed of ["/privacy/", "/terms/", "/contact/"]) {
    record(`${tag} footer lists ${needed}`, footerHrefs.includes(needed), footerHrefs.join(","));
  }
}

async function drivePhoneMenu(page, tag) {
  await page.goto(`${base}/`, { waitUntil: "load" });
  const toggle = page.locator("header details.ss-header-menu > summary");
  const count = await toggle.count();
  record(`${tag} phone menu exists`, count >= 1, `toggles=${count}`);
  if (count >= 1) {
    await toggle.first().click();
    const drawer = page.locator("header details.ss-header-menu").first();
    const open = await drawer.getAttribute("open");
    record(`${tag} phone menu opens`, open !== null, `open=${open}`);
    const link = page.locator("header details.ss-header-menu a[href='/pricing/']").first();
    if ((await link.count()) >= 1 && (await link.isVisible())) {
      await link.click();
      await page.waitForLoadState("load");
      record(`${tag} phone menu navigates`, page.url().includes("/pricing/"), page.url());
    } else {
      record(`${tag} phone menu navigates`, false, "pricing link not visible after opening");
    }
  }
}

async function checkFirstScreen(page, tag) {
  // After a run at 1440x900 the inputs, the button and the result sit in the
  // first screen.
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(`${base}/`, { waitUntil: "load" });
  await page.selectOption("#ycc-source", "stock");
  await page.locator("button[data-jtbd-action]").click();
  await page.locator("[data-tool-output] .verdict-stamp").waitFor({ state: "visible" });
  const bottoms = await page.evaluate(() => {
    const pick = (selector) => document.querySelector(selector)?.getBoundingClientRect().bottom ?? null;
    return {
      source: pick("#ycc-source"),
      button: pick("button[data-jtbd-action]"),
      result: pick("[data-tool-output]"),
      inner: window.innerHeight,
    };
  });
  const ok = bottoms.source <= bottoms.inner && bottoms.button <= bottoms.inner && bottoms.result <= bottoms.inner;
  record(`${tag} tool loop fits the first screen`, ok, JSON.stringify(bottoms));
}

async function driveContact(page, tag) {
  await page.goto(`${base}/contact/`, { waitUntil: "load" });
  const form = page.locator("form[data-shipsite-contact]");
  record(`${tag} contact form present`, (await form.count()) === 1, `count=${await form.count()}`);
  await page.fill("#ycc-cemail", "verify-live@example.com");
  await page.fill("#ycc-cmessage", "Automated real-use check: please ignore. Sent by checks/verify-live.mjs.");
  await page.locator("form[data-shipsite-contact] button[type='submit']").click();
  const status = page.locator("[data-shipsite-status]");
  await page.waitForFunction(() => (document.querySelector("[data-shipsite-status]")?.textContent ?? "").length > 0, null, { timeout: 15000 });
  const text = (await status.textContent())?.trim() ?? "";
  const ok = text.includes("stored") && (await status.getAttribute("data-kind")) === "ok";
  record(`${tag} contact form stores the message`, ok, `status="${text.slice(0, 80)}"`);
}

const browser = await engine.launch();
try {
  // Desktop pass.
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await desktop.newPage();
  watch(page, "desktop");
  await driveTool(page, "desktop");
  await checkFirstScreen(page, "desktop");
  await driveChrome(page, "desktop");
  await driveContact(page, "desktop");
  await checkOverflow(page, "desktop");
  // Let in-flight beacons (the events POST) finish so a close never cancels one.
  await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
  await desktop.close();

  // Phone pass: 390x844, touch, mobile, no WebGPU — the core job once more.
  const phone = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  await phone.addInitScript(() => {
    delete Navigator.prototype.gpu;
  });
  const mobilePage = await phone.newPage();
  watch(mobilePage, "phone");
  await mobilePage.goto(`${base}/`, { waitUntil: "load" });
  await mobilePage.selectOption("#ycc-source", "unknown");
  await mobilePage.locator("button[data-jtbd-action]").click();
  const phoneStamp = await mobilePage.locator("[data-tool-output] .verdict-stamp").textContent();
  record("phone tool returns its verdict", phoneStamp?.trim() === "Replace", `stamp="${phoneStamp?.trim()}"`);
  await mobilePage.locator("[data-shipsite-example]").click();
  const phoneExampleTitle = await mobilePage.locator("#ycc-title").inputValue();
  record("phone example fills every input", phoneExampleTitle.includes("Monkeys Spinning Monkeys"), `title="${phoneExampleTitle}"`);
  await drivePhoneMenu(mobilePage, "phone");
  await checkOverflow(mobilePage, "phone");
  await driveContact(mobilePage, "phone");
  // Let in-flight beacons (the events POST) finish so a close never cancels one.
  await mobilePage.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
  await phone.close();
} finally {
  await browser.close();
}

const clean = failures.length === 0 && consoleErrors.length === 0 && failedRequests.length === 0 && overflow.length === 0;
if (consoleErrors.length) failures.push(...consoleErrors.map((line) => `console: ${line}`));
if (failedRequests.length) failures.push(...failedRequests.map((line) => `request: ${line}`));
if (overflow.length) failures.push(...overflow.map((line) => `overflow: ${line}`));

console.log(
  "VERIFY_LIVE " +
    JSON.stringify({
      controls,
      overflow,
      consoleErrors,
      failedRequests,
    })
);
console.log(failures.length ? `FAILURES:\n- ${failures.join("\n- ")}` : "ALL PASSED");
process.exit(clean ? 0 : 1);
