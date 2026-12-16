"use client";
// The home tool: the pre-flight licence check. It asks five questions about
// the track and its paperwork and answers with keep / evidence missing /
// replace, entirely in the visitor's browser. The verdict rules live in
// ./preflight-verdict; this component is only its controls and its result.
import { useState, type FormEvent } from "react";
import {
  PREFLIGHT_DEFAULTS,
  evaluatePreflight,
  WORKED_EXAMPLE,
  type PreflightAnswers,
  type PreflightResult,
  type SourceValue,
  type YesNo,
} from "./preflight-verdict";
import { track } from "../../lib/shipsite-events";
import type { UiStrings } from "../../lib/ui-strings";

export function PreflightChecker({ strings: t }: { strings: UiStrings }) {
  const [answers, setAnswers] = useState<PreflightAnswers>({ ...PREFLIGHT_DEFAULTS });
  const [result, setResult] = useState<PreflightResult | null>(null);
  const [pending, setPending] = useState(false);
  const [checked, setChecked] = useState<PreflightAnswers | null>(null);
  const [more, setMore] = useState(false);
  const ready = Boolean(answers.source);

  function set<K extends keyof PreflightAnswers>(key: K, value: PreflightAnswers[K]) {
    setAnswers((was) => ({ ...was, [key]: value }));
  }

  async function onCheck(event: FormEvent) {
    event.preventDefault();
    if (!ready) return;
    const snapshot = { ...answers };
    setChecked(snapshot);
    setResult(null);
    // A visible working state for the run, so the site counts it: the kit
    // records task_start on "working" and task_complete on "success", and an
    // idle→success jump with no working frame is reported as no run at all.
    setPending(true);
    await new Promise((resolve) => setTimeout(resolve, 0));
    setResult(evaluatePreflight(snapshot));
    setPending(false);
  }

  function onReset() {
    setAnswers({ ...PREFLIGHT_DEFAULTS });
    setChecked(null);
    setResult(null);
  }

  // The worked example: one control that fills every input with a real track's
  // paperwork (a Creative Commons track, licence in writing, monetized) and
  // lands its verdict at once, so a visitor sees what a finished check reads like.
  function onExample() {
    const snapshot: PreflightAnswers = { ...WORKED_EXAMPLE.answers };
    setAnswers(snapshot);
    setChecked(snapshot);
    setResult(evaluatePreflight(snapshot));
  }

  const stamps = { keep: t.stampKeep, missing: t.stampMissing, replace: t.stampReplace } as const;
  const sourceLabels = {
    own: t.sourceOwn,
    stock: t.sourceStock,
    creative_commons: t.sourceCreativeCommons,
    found_online: t.sourceFoundOnline,
    unknown: t.sourceUnknown,
  } as const;

  return (
    <>
      <section
      id="checker"
      className="ss-tool"
      aria-label={t.deskLabel}
      data-capability="preflight-verdict"
      data-operation="evaluate"
      data-state={pending ? "working" : result ? "success" : "idle"}
    >
      <div className="ss-tool-body" data-split>
        <div className="ss-tool-part">
          <form className="ycc-desk-form" onSubmit={onCheck} noValidate>
            <p className="ycc-legend">{t.questionsLegend}</p>
            <div className="ss-field">
              <label className="ss-field-label" htmlFor="ycc-title">{t.titleLabel}</label>
              <input
                id="ycc-title"
                type="text"
                data-tool-input="title"
                value={answers.title}
                placeholder={t.titlePlaceholder}
                onChange={(event) => set("title", event.target.value)}
              />
            </div>
            <div className="ss-field">
              <label className="ss-field-label" htmlFor="ycc-source">{t.sourceLabel}</label>
              <select
                id="ycc-source"
                data-tool-input="source"
                value={answers.source}
                onChange={(event) => set("source", event.target.value as SourceValue)}
              >
                <option value="own">{t.sourceOwn}</option>
                <option value="stock">{t.sourceStock}</option>
                <option value="creative_commons">{t.sourceCreativeCommons}</option>
                <option value="found_online">{t.sourceFoundOnline}</option>
                <option value="unknown">{t.sourceUnknown}</option>
              </select>
            </div>
            <div className="ss-field">
              <label className="ss-field-label" htmlFor="ycc-terms">{t.writtenLabel}</label>
              <select
                id="ycc-terms"
                data-tool-input="written-terms"
                value={answers.writtenTerms}
                onChange={(event) => set("writtenTerms", event.target.value as YesNo)}
              >
                <option value="no">{t.writtenNo}</option>
                <option value="yes">{t.writtenYes}</option>
              </select>
            </div>
            <div className="ss-field">
              <label className="ss-field-label" htmlFor="ycc-monetize">{t.monetizeLabel}</label>
              <select
                id="ycc-monetize"
                data-tool-input="monetize"
                value={answers.monetize}
                onChange={(event) => set("monetize", event.target.value as YesNo)}
              >
                <option value="yes">{t.answerYes}</option>
                <option value="no">{t.answerNo}</option>
              </select>
            </div>
            {/* The one softener (a never-public video faces no public claim)
                is the setting fewer visitors decide with: it folds behind the
                single "More options" toggle, on its sensible default (public). */}
            <button
              type="button"
              className="ycc-more-toggle"
              aria-expanded={more}
              onClick={() => setMore((was) => !was)}
            >
              {t.moreOptions}
            </button>
            {more ? (
              <div className="ss-field">
                <label className="ss-field-label" htmlFor="ycc-public">{t.publicLabel}</label>
                <select
                  id="ycc-public"
                  data-tool-input="public"
                  value={answers.public}
                  onChange={(event) => set("public", event.target.value as YesNo)}
                >
                  <option value="yes">{t.answerYes}</option>
                  <option value="no">{t.answerNo}</option>
                </select>
              </div>
            ) : null}
            <div className="capability-actions">
              <button
                type="submit"
                className="button ss-primary"
                data-jtbd-action
                aria-disabled={ready ? undefined : "true"}
                onClick={ready ? undefined : () => document.getElementById("ycc-source")?.focus()}
              >
                {ready ? t.checkReady : t.checkNotReady}
              </button>
            </div>
          </form>
        </div>
        <div className="ss-tool-part ycc-desk-result">
          <div data-tool-output>
            {result ? (
              <div className="ycc-verdict">
                <div className="ycc-verdict-head">
                  <span className={`verdict-stamp${result.kind === "replace" ? " replace" : result.kind === "missing" ? " missing" : ""}`}>
                    {stamps[result.kind]}
                  </span>
                </div>
                {checked ? (
                  <p className="ycc-echo">
                    {t.echoLabel} {sourceLabels[checked.source]}, {t.echoWritten}:{" "}
                    {checked.writtenTerms === "yes" ? t.writtenYes : t.writtenNo}, {t.echoMonetize}:{" "}
                    {checked.monetize === "yes" ? t.answerYes : t.answerNo}, {t.echoPublic}:{" "}
                    {checked.public === "yes" ? t.answerYes : t.answerNo}
                  </p>
                ) : null}
                <p className="ycc-why">{t[result.whyKey]}</p>
                {result.onFileKeys.length ? (
                  <div>
                    <p className="ycc-list-title">{t.onFileLead}</p>
                    <ul className="ycc-onfile">
                      {result.onFileKeys.map((key) => (
                        <li key={key}>{t[key]}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                {result.lines.length ? (
                  <div>
                    <p className="ycc-list-title">{t.linesLead}</p>
                    <ul className="ycc-lines">
                      {result.lines.map((line, index) => (
                        <li key={index}>
                          {t[line.textKey]}
                          {line.href && line.linkKey ? (
                            <>
                              {" "}
                              <a href={line.href} onClick={() => track("evidence_open", { item: line.textKey, url_host: new URL(line.href!, location.origin).hostname })} target="_blank" rel="noreferrer">{t[line.linkKey]}</a>
                            </>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                <button type="button" className="ycc-reset" onClick={onReset}>{t.reset}</button>
              </div>
            ) : (
              <p className="ycc-result-empty">{t.resultPending}</p>
            )}
          </div>
        </div>
      </div>
      {/* The privacy line stays as the tool's one hint. The demo and its
          licence credit sit below the tool section: the first screen is the
          six decisions and the start, nothing else. */}
      <div className="ycc-tool-foot">
        <p className="ycc-tool-note">{t.privacyNote}</p>
      </div>
    </section>
    <div className="ycc-example-row">
      <button type="button" className="ycc-example" data-shipsite-example onClick={onExample}>
        {t.exampleAction}
      </button>
      <p className="ycc-example-credit" data-shipsite-example-credit>
        {t.examplePrefix}{" "}
        <a href={WORKED_EXAMPLE.trackHref} target="_blank" rel="noreferrer">“{WORKED_EXAMPLE.title}”</a>{" "}
        {t.exampleCreator},{" "}
        <a href={WORKED_EXAMPLE.creditHref} target="_blank" rel="noreferrer">{t.exampleLicence}</a>
      </p>
    </div>
    </>
  );
}
