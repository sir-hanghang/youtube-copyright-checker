"use client";
// The contact form: posts to the site's own Worker (/api/_site/contact),
// which stores the message in D1. The status line reports what happened.
import { useState, type FormEvent } from "react";
import type { UiStrings } from "../../lib/ui-strings";

type Status = "idle" | "sending" | "ok" | "error" | "rate";

export function ContactForm({ strings: t }: { strings: UiStrings }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<Status>("idle");

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    try {
      const response = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, email, message }),
      });
      if (response.ok) setStatus("ok");
      else if (response.status === 429) setStatus("rate");
      else setStatus("error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <form className="ss-contact" data-shipsite-contact onSubmit={onSubmit} noValidate aria-label={t.contactFormLabel}>
      <div className="ss-field">
        <label className="ss-field-label" htmlFor="ycc-cname">{t.contactNameLabel}</label>
        <input
          id="ycc-cname"
          type="text"
          name="name"
          autoComplete="name"
          value={name}
          placeholder={t.contactNamePlaceholder}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <div className="ss-field">
        <label className="ss-field-label" htmlFor="ycc-cemail">{t.contactEmailLabel}</label>
        <input
          id="ycc-cemail"
          type="email"
          name="email"
          required
          autoComplete="email"
          value={email}
          placeholder={t.contactEmailPlaceholder}
          onChange={(event) => setEmail(event.target.value)}
        />
      </div>
      <div className="ss-field">
        <label className="ss-field-label" htmlFor="ycc-cmessage">{t.contactMessageLabel}</label>
        <textarea
          id="ycc-cmessage"
          name="message"
          required
          rows={6}
          value={message}
          placeholder={t.contactMessagePlaceholder}
          onChange={(event) => setMessage(event.target.value)}
        />
      </div>
      <div className="capability-actions">
        <button type="submit" className="button ss-primary" aria-busy={status === "sending" || undefined}>
          {status === "sending" ? t.contactSending : t.contactSend}
        </button>
      </div>
      <p
        className="ycc-status"
        data-shipsite-status
        role="status"
        aria-live="polite"
        data-kind={status === "ok" ? "ok" : status === "error" || status === "rate" ? "error" : undefined}
      >
        {status === "ok" ? t.contactOk : status === "error" ? t.contactError : status === "rate" ? t.contactRateLimited : ""}
      </p>
    </form>
  );
}
