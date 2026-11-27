import { takeBudget } from "../../../lib/request-budget";
import { database } from "../../../lib/db";
import { canonicalSubmission, readSubmissionBody, submissionHosts } from "../../../lib/submissions";

export async function POST(request: Request) {
  const hosts = submissionHosts();
  if (!process.env.DATABASE_URL || !hosts.size) return Response.json({ error: "Submissions disabled" }, { status: 503 });
  let body: unknown;
  try {
    body = await readSubmissionBody(request);
  } catch {
    return Response.json({ error: "Invalid submission" }, { status: 400 });
  }
  const url = canonicalSubmission(body && typeof body === "object" && "url" in body ? body.url : null, hosts);
  if (!url) return Response.json({ error: "Unsupported listing link" }, { status: 400 });

  try {
    const accepted = await database().$transaction(async tx => {
      if (!await takeBudget(tx, "link-submission", 20)) return false;
      await tx.linkSubmission.upsert({ where: { canonicalUrl: url }, create: { canonicalUrl: url }, update: {} });
      return true;
    });
    return accepted ? Response.json({ status: "pending" }, { status: 202 })
      : Response.json({ error: "Too many submissions" }, { status: 429, headers: { "Retry-After": "60" } });
  } catch {
    return Response.json({ error: "Submissions temporarily unavailable" }, { status: 503 });
  }
}
