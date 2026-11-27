import { isIP } from "node:net";

export function submissionHosts() {
  return new Set((process.env.SUBMISSION_HOSTS ?? "").split(",").map(host => host.trim().toLowerCase()).filter(Boolean));
}

// Submitted addresses are stored for manual review. This path performs no network requests.
export function canonicalSubmission(value: unknown, allowedHosts: ReadonlySet<string>) {
  if (typeof value !== "string" || value.length > 1800 || /[\s\\\u0000-\u001f\u007f]/u.test(value.trim())) return null;
  const url = URL.parse(value.trim());
  if (!url || url.protocol !== "https:" || url.port || url.username || url.password || url.pathname === "/") return null;
  const host = url.hostname;
  if (isIP(host.replace(/^\[|\]$/g, "")) || !host.includes(".") || host.endsWith(".") ||
    /(?:^|\.)(?:localhost|local|internal|test|invalid)$/.test(host) || !allowedHosts.has(host)) return null;
  url.hash = "";
  url.search = "";
  return url.href;
}

export async function readSubmissionBody(request: Request): Promise<unknown> {
  if (request.headers.get("content-type")?.split(";")[0].trim().toLowerCase() !== "application/json") throw new Error("Invalid content type");
  const chunks = request.body?.getReader();
  if (!chunks) throw new Error("Missing request body");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let text = "";
  try {
    while (true) {
      const { value, done } = await chunks.read();
      if (done) return JSON.parse(text + decoder.decode());
      size += value.byteLength;
      if (size > 4096) throw new Error("Request too large");
      text += decoder.decode(value, { stream: true });
    }
  } catch (error) {
    void chunks.cancel().catch(() => {});
    throw error;
  }
}
