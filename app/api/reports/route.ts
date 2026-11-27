import { database } from "../../../lib/db";
import { reportReasons } from "../../../lib/report-reasons";
import { takeBudget } from "../../../lib/request-budget";
import { readSubmissionBody } from "../../../lib/submissions";

export async function POST(request: Request) {
  if (!process.env.DATABASE_URL) return Response.json({ error: "Reports unavailable" }, { status: 503 });
  let body: unknown;
  try { body = await readSubmissionBody(request); }
  catch { return Response.json({ error: "Invalid report" }, { status: 400 }); }
  if (!body || typeof body !== "object" || !("id" in body) || !("reason" in body)) return Response.json({ error: "Invalid report" }, { status: 400 });
  const { id, reason } = body;
  if (typeof id !== "string" || !/^[a-z0-9-]{1,80}$/.test(id) || !reportReasons.some(value => value === reason)) {
    return Response.json({ error: "Invalid report" }, { status: 400 });
  }
  try {
    const outcome = await database().$transaction(async tx => {
      if (!await takeBudget(tx, "listing-report", 20)) return 429;
      const listing = await tx.listing.findFirst({ where: { id, hiddenAt: null, source: { enabled: true } }, select: { id: true } });
      if (!listing) return 404;
      await tx.listingReport.create({ data: { listingId: id, reason: String(reason) } });
      return 202;
    });
    return Response.json({ status: outcome === 202 ? "pending" : "rejected" }, {
      status: outcome, ...(outcome === 429 ? { headers: { "Retry-After": "60" } } : {}),
    });
  } catch {
    return Response.json({ error: "Reports temporarily unavailable" }, { status: 503 });
  }
}
