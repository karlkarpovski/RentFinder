"use client";
import dynamic from "next/dynamic";
import { useState, type FormEvent } from "react";

const FadeContent = dynamic(() => import("../../../components/FadeContent"));

export default function Report({ id }: { id: string }) {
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

  return <details className="report"><summary>Report this listing</summary>
    <form onSubmit={report}><label>Reason<select name="reason" required defaultValue=""><option value="" disabled>Select a reason</option><option>Incorrect information</option><option>Duplicate listing</option><option>Room unavailable</option><option>Removal request</option></select></label>
      <button type="submit">Save demo report</button>
    </form>
    <div role="status">{status && (animate ? <FadeContent trigger="mount" duration={0.18} initialOpacity={0.45}>{status}</FadeContent> : status)}</div>
  </details>;
}
