import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { adminAuthorized } from "../../lib/admin-auth";
import { database } from "../../lib/db";
import { updateOperations } from "./actions";

function Action({ operation, id, other, children }: { operation: string; id: string; other?: string; children: React.ReactNode }) {
  return <form action={updateOperations}>
    <input name="operation" value={operation} type="hidden"/>
    <input name="id" value={id} type="hidden"/>
    {other && <input name="other" value={other} type="hidden"/>}
    <button type="submit">{children}</button>
  </form>;
}

function when(value: Date | null) { return value?.toISOString().replace("T", " ").slice(0, 16) ?? "—"; }

export default async function AdminPage() {
  if (!adminAuthorized((await headers()).get("authorization"))) notFound();
  const db = database();
  const [sources, jobs, listings, duplicates, reports, submissions] = await Promise.all([
    db.source.findMany({ include: { _count: { select: { listings: true } } }, orderBy: { id: "asc" } }),
    db.ingestionJob.findMany({ take: 25, orderBy: { createdAt: "desc" }, include: { runs: { orderBy: { attempt: "asc" } } } }),
    db.$queryRaw<{ id: string; title: string; hiddenAt: Date | null; lastSeenAt: Date; observation: string }[]>`
      SELECT l."id", l."title", l."hiddenAt", l."lastSeenAt", l."observation"
      FROM "Listing" l JOIN "Source" s ON s."id" = l."sourceId"
      WHERE l."hiddenAt" IS NOT NULL OR l."observation" != 'SEEN'
        OR l."availability" = 'STALE' OR l."lastSeenAt" <= NOW() - s."staleAfterDays" * INTERVAL '1 day'
      ORDER BY l."lastSeenAt" ASC LIMIT 50
    `,
    db.duplicateCandidate.findMany({ where: { status: "PENDING" }, orderBy: { discoveredAt: "asc" }, take: 50, include: { left: { select: { title: true } }, right: { select: { title: true } } } }),
    db.listingReport.findMany({ where: { status: "PENDING" }, orderBy: { submittedAt: "asc" }, take: 50, include: { listing: { select: { title: true } } } }),
    db.linkSubmission.findMany({ where: { status: "PENDING" }, orderBy: { submittedAt: "asc" }, take: 50 }),
  ]);
  return <main id="main" className="shell detail admin">
    <h1>Source operations</h1>
    <section><h2>Sources</h2>
      {!sources.length && <p>No sources configured.</p>}
      {sources.map(source => <article key={source.id}><div><strong>{source.name}</strong><p>{source.enabled ? "Enabled" : "Disabled"} · {source._count.listings} listings · Stale after {source.staleAfterDays} days</p><p>Last successful run {when(source.lastSuccessAt)} UTC</p></div><div className="admin-actions">
        <Action id={source.id} operation={source.enabled ? "source-disable" : "source-enable"}>{source.enabled ? "Disable" : "Enable"}</Action>
        {source.enabled && source.id === "demo" && <Action id={source.id} operation="source-scan">Queue scan</Action>}
      </div></article>)}
    </section>
    <section><h2>Recent ingestion runs</h2>
      {!jobs.length && <p>No runs recorded.</p>}
      {jobs.map(job => <article key={job.id}><div><strong>{job.sourceId} · {job.status}</strong><p>{when(job.createdAt)} UTC · {job.attempts} attempts · {job.imported ?? "—"} imported</p>
        {job.runs.map(run => <p key={run.attempt}>Attempt {run.attempt}: {run.outcome ?? "Running"} {run.message ?? ""}</p>)}</div></article>)}
    </section>
    <section><h2>Stale, missing, or hidden listings</h2>
      {!listings.length && <p>No listings to review.</p>}
      {listings.map(listing => <article key={listing.id}><div><strong>{listing.title}</strong><p>{listing.hiddenAt ? "Hidden" : listing.observation} · Last seen {when(listing.lastSeenAt)} UTC</p></div>
        <Action id={listing.id} operation={listing.hiddenAt ? "restore-listing" : "hide-listing"}>{listing.hiddenAt ? "Restore" : "Hide listing"}</Action>
      </article>)}
    </section>
    <section><h2>Possible duplicates</h2>
      {!duplicates.length && <p>No pending candidates.</p>}
      {duplicates.map(item => <article key={item.leftId + ":" + item.rightId}><div><strong>{item.left.title} / {item.right.title}</strong><p>{item.reason} · {Math.round(item.confidence * 100)}%</p></div><div className="admin-actions">
        <Action id={item.leftId} other={item.rightId} operation="accept-duplicate">Confirm match</Action>
        <Action id={item.leftId} other={item.rightId} operation="reject-duplicate">Reject match</Action>
      </div></article>)}
    </section>
    <section><h2>Reports and removals</h2>
      {!reports.length && <p>No pending reports.</p>}
      {reports.map(report => <article key={report.id}><div><strong>{report.listing.title}</strong><p>{report.reason} · {when(report.submittedAt)} UTC</p></div><div className="admin-actions">
        <Action id={report.id} operation="accept-report">{report.reason === "Removal request" ? "Approve and hide" : "Accept report"}</Action>
        <Action id={report.id} operation="reject-report">Dismiss</Action>
      </div></article>)}
    </section>
    <section><h2>Suggested links</h2>
      {!submissions.length && <p>No links awaiting review.</p>}
      {submissions.map(item => <article key={item.id}><div><strong>{item.canonicalUrl}</strong><p>{when(item.submittedAt)} UTC</p></div><div className="admin-actions">
        <Action id={item.id} operation="accept-submission">Mark reviewed</Action>
        <Action id={item.id} operation="reject-submission">Reject</Action>
      </div></article>)}
    </section>
  </main>;
}
