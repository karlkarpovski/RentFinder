"use client";
import { translator, type Locale } from "../../../lib/i18n";
import dynamic from "next/dynamic";
import { useState, type FormEvent } from "react";

const FadeContent = dynamic(() => import("../../../components/FadeContent"));
const reasons = ["Incorrect information", "Duplicate listing", "Room unavailable", "Removal request"];

export default function Report({ id, locale }: { id: string; locale: Locale }) {
  const t = translator(locale);
  const [status,setStatus] = useState("");
  const [animate,setAnimate] = useState(false);

  function report(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      localStorage.setItem("rentfinder:report:" + id, String(data.get("reason")));
      setStatus("Demo report saved on this device.");
    } catch {
      setStatus("This browser could not save the demo report.");
    }
    setAnimate(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }

  return <details className="report"><summary>{t("Report this listing")}</summary>
    <form onSubmit={report}><label>{t("Reason")}<select name="reason" required defaultValue=""><option value="" disabled>{t("Select a reason")}</option>{reasons.map(reason => <option key={reason} value={reason}>{t(reason)}</option>)}</select></label>
      <button type="submit">{t("Save demo report")}</button>
    </form>
    <div role="status">{status && (animate ? <FadeContent trigger="mount" duration={0.18} initialOpacity={0.45}>{t(status)}</FadeContent> : t(status))}</div>
  </details>;
}
