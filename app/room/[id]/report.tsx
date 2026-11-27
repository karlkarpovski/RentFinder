"use client";
import { translator, type Locale } from "../../../lib/i18n";
import { reportReasons } from "../../../lib/report-reasons";
import dynamic from "next/dynamic";
import { useState, type FormEvent } from "react";

const FadeContent = dynamic(() => import("../../../components/FadeContent"));

export default function Report({ id, locale, persistent }: { id: string; locale: Locale; persistent: boolean }) {
  const t = translator(locale);
  const [status,setStatus] = useState("");
  const [animate,setAnimate] = useState(false);
  const [sending,setSending] = useState(false);

  async function report(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSending(true);
    setStatus("");
    setAnimate(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    try {
      if (persistent) {
        const response = await fetch("/api/reports", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ id, reason: data.get("reason") }),
        });
        if (response.status === 429) setStatus("Too many submissions. Try again in a minute.");
        else setStatus(response.ok ? "Report queued for review." : "Could not send the report.");
      } else {
        localStorage.setItem("rentfinder:report:" + id, String(data.get("reason")));
        setStatus("Demo report saved on this device.");
      }
    } catch {
      setStatus(persistent ? "Could not send the report." : "This browser could not save the demo report.");
    } finally {
      setSending(false);
    }
  }

  return <details className="report"><summary>{t("Report this listing")}</summary>
    <form onSubmit={report}><label>{t("Reason")}<select name="reason" required defaultValue=""><option value="" disabled>{t("Select a reason")}</option>{reportReasons.map(reason => <option key={reason} value={reason}>{t(reason)}</option>)}</select></label>
      <button type="submit" disabled={sending}>{t(sending ? "Sending…" : persistent ? "Send report" : "Save demo report")}</button>
    </form>
    <div role="status">{status && (animate ? <FadeContent trigger="mount" duration={0.18} initialOpacity={0.45}>{t(status)}</FadeContent> : t(status))}</div>
  </details>;
}
