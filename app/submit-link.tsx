"use client";

import { useState, type FormEvent } from "react";
import { translator, type Locale } from "../lib/i18n";

export function SubmitLink({ locale }: { locale: Locale }) {
  const t = translator(locale);
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setSending(true);
    setStatus("");
    try {
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ url: new FormData(form).get("url") }),
      });
      if (response.status === 202) {
        form.reset();
        setStatus("Link queued for review.");
      } else if (response.status === 400) {
        setStatus("Enter a listing link from a supported website.");
      } else if (response.status === 429) {
        setStatus("Too many submissions. Try again in a minute.");
      } else {
        setStatus("Link submissions are temporarily unavailable.");
      }
    } catch {
      setStatus("Link submissions are temporarily unavailable.");
    } finally {
      setSending(false);
    }
  }

  return <details className="report">
    <summary>{t("Suggest a listing")}</summary>
    <form onSubmit={submit}>
      <label>{t("Listing link")}<input type="url" name="url" required maxLength={1800}/></label>
      <button type="submit" disabled={sending}>{t(sending ? "Sending…" : "Send for review")}</button>
    </form>
    <div role="status">{status && t(status)}</div>
  </details>;
}
