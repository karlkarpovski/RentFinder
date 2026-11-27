import { randomUUID } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";
import { database } from "../db.ts";
import type { Prisma } from "../../generated/prisma/client.ts";
import { normalize } from "../listings.ts";
import { connectors, fixtureConnector, type Connector, type SourceRecord } from "./connectors.ts";
import { duplicateMatch, freshness, parseArea, parseRent, plainText } from "./normalize.ts";

const leaseMs = 120_000;
const scanMs = 60_000;
const defaultMaxAttempts = 3;
type Job = { id: string; sourceId: string; attempts: number };
type Source = { id: string; cursor: string | null; staleAfterDays: number; lastSuccessAt: Date | null };

export async function enqueueFixtures() {
  const db = database();
  if (process.env.INGEST_DEMO_FIXTURES === "true") {
    await db.$executeRaw`
      INSERT INTO "Source" ("id", "name", "enabled", "isDemo")
      VALUES (${fixtureConnector.id}, ${fixtureConnector.name}, true, true)
      ON CONFLICT ("id") DO NOTHING
    `;
  }
  const inserted = await db.$queryRaw<{ id: string }[]>`
    INSERT INTO "IngestionJob" ("id", "sourceId")
    SELECT ${randomUUID()}, "id" FROM "Source" WHERE "id" = ${fixtureConnector.id} AND "enabled"
    ON CONFLICT DO NOTHING RETURNING "id"
  `;
  if (inserted.length) return inserted[0].id;
  const active = await db.ingestionJob.findFirst({
    where: { sourceId: fixtureConnector.id, source: { enabled: true }, status: { in: ["QUEUED", "RUNNING"] } },
  });
  return active?.id ?? null;
}

async function claim(registry: ReadonlyMap<string, Connector>) {
  return database().$transaction(async tx => {
    const [job] = await tx.$queryRaw<(Job & { wasRunning: boolean })[]>`
      SELECT "id", "sourceId", "attempts", ("status" = 'RUNNING') AS "wasRunning" FROM "IngestionJob"
      WHERE ("status" = 'QUEUED' AND "scheduledAt" <= NOW()) OR ("status" = 'RUNNING' AND "leaseUntil" <= NOW())
      ORDER BY "scheduledAt", "id" LIMIT 1 FOR UPDATE SKIP LOCKED
    `;
    if (!job) return null;
    if (job.wasRunning) {
      await tx.ingestionAttempt.update({
        where: { jobId_attempt: { jobId: job.id, attempt: job.attempts } },
        data: { finishedAt: new Date(), outcome: "LEASE_EXPIRED" },
      });
    }

    const maxAttempts = registry.get(job.sourceId)?.maxAttempts ?? defaultMaxAttempts;
    if (job.attempts >= maxAttempts) {
      await tx.ingestionJob.update({
        where: { id: job.id }, data: { status: "FAILED", leaseUntil: null, finishedAt: new Date() },
      });
      return null;
    }

    const attempts = job.attempts + 1;
    await tx.ingestionJob.update({
      where: { id: job.id }, data: { status: "RUNNING", attempts, leaseUntil: new Date(Date.now() + leaseMs) },
    });
    await tx.ingestionAttempt.create({ data: { jobId: job.id, attempt: attempts } });
    return { id: job.id, sourceId: job.sourceId, attempts };
  });
}

async function scan(connector: Connector, source: Source) {
  const signal = AbortSignal.timeout(scanMs);
  if (source.lastSuccessAt) {
    const wait = connector.minIntervalMs - (Date.now() - source.lastSuccessAt.getTime());
    if (wait > 0) await delay(wait, undefined, { signal });
  }
  const records = new Map<string, SourceRecord>();
  const seenPages = new Set<string>();
  let page: string | null = null;
  let nextCursor: string | null = source.cursor;
  do {
    signal.throwIfAborted();
    const result = await connector.fetchPage({ cursor: source.cursor, page, signal });
    signal.throwIfAborted();
    for (const row of result.records) {
      if (!row.externalId || !row.title.trim()) throw new Error("Invalid connector record");
      records.set(row.externalId, row);
    }
    page = result.nextPage;
    nextCursor = result.nextCursor;
    if (page !== null) {
      if (seenPages.has(page) || seenPages.size >= 100 || records.size > 10_000) throw new Error("Scan limit exceeded");
      seenPages.add(page);
      if (connector.minIntervalMs) await delay(connector.minIntervalMs, undefined, { signal });
    }
  } while (page !== null);
  if (records.size > 10_000) throw new Error("Scan limit exceeded");
  return { records: [...records.values()], nextCursor };
}

async function recordListing(tx: Prisma.TransactionClient, source: Source, row: SourceRecord, now: Date) {
  const rent = parseRent(row.priceText);
  const area = parseArea(row.areaText);
  const observed = row.observedAt ?? now;
  const availability = freshness(observed, now, source.staleAfterDays, row.availability);
  const data = {
    originalUrl: row.originalUrl, canonicalUrl: row.canonicalUrl,
    title: plainText(row.title), normalizedTitle: normalize(row.title),
    description: row.description === null ? null : plainText(row.description),
    monthlyRent: rent.value, originalPrice: row.priceText, area: area.value, originalArea: row.areaText,
    deposit: row.deposit, additionalCharges: row.additionalCharges === null ? null : plainText(row.additionalCharges),
    roomType: row.roomType, amenities: row.amenities, address: row.address === null ? null : plainText(row.address),
    district: row.district, normalizedDistrict: row.district === null ? null : normalize(row.district),
    campus: row.campus, latitude: row.coordinates?.lat ?? null, longitude: row.coordinates?.lng ?? null,
    locationPrecision: row.locationPrecision, publishedAt: row.publishedAt, lastCheckedAt: observed, lastSeenAt: observed,
    observation: row.availability === "UNAVAILABLE" ? "EXPLICIT_UNAVAILABLE" as const : "SEEN" as const,
    availability, imageReferences: row.images,
    provenance: {
      sourceId: source.id, externalId: row.externalId,
      fields: {
        monthlyRent: rent.confidence, area: area.confidence, title: "explicit",
        address: row.address === null ? "missing" : "explicit",
        coordinates: row.coordinates === null ? "missing" : row.locationPrecision.toLowerCase(),
        deposit: row.deposit === null ? "missing" : "explicit",
        amenities: row.amenities.length ? "explicit" : "missing",
        availability: row.availability === "UNKNOWN" ? "missing" : "explicit",
      },
    },
  };
  const listing = await tx.listing.upsert({
    where: { sourceId_externalId: { sourceId: source.id, externalId: row.externalId } },
    create: { id: source.id === fixtureConnector.id ? row.externalId : randomUUID(), sourceId: source.id, externalId: row.externalId, firstDiscoveredAt: observed, ...data },
    update: data,
  });
  const comparable = data.monthlyRent !== null && data.area !== null && data.roomType && data.normalizedDistrict
    ? [{ normalizedTitle: data.normalizedTitle, normalizedDistrict: data.normalizedDistrict, monthlyRent: data.monthlyRent, area: data.area, roomType: data.roomType }]
    : [];
  const candidates = await tx.listing.findMany({
    where: { id: { not: listing.id }, OR: [{ canonicalUrl: listing.canonicalUrl }, ...comparable] },
    select: { id: true, canonicalUrl: true, normalizedTitle: true, normalizedDistrict: true, monthlyRent: true, area: true, roomType: true },
    orderBy: { id: "asc" }, take: 100,
  });
  for (const candidate of candidates) {
    const match = duplicateMatch(listing, candidate);
    if (!match) continue;
    const [leftId, rightId] = [listing.id, candidate.id].sort();
    await tx.duplicateCandidate.upsert({
      where: { leftId_rightId: { leftId, rightId } },
      create: { leftId, rightId, ...match }, update: {},
    });
  }
}

async function stillOwnsJob(tx: Prisma.TransactionClient, job: Job) {
  const rows = await tx.$queryRaw<{ id: string }[]>`
    SELECT "id" FROM "IngestionJob" WHERE "id" = ${job.id} AND "attempts" = ${job.attempts}
      AND "status" = 'RUNNING' AND "leaseUntil" > NOW() FOR UPDATE
  `;
  return rows.length > 0;
}

async function finish(tx: Prisma.TransactionClient, job: Job, status: "SUCCEEDED" | "FAILED" | "QUEUED" | "CANCELLED", message?: string, imported?: number) {
  const now = new Date();
  await tx.ingestionJob.update({
    where: { id: job.id },
    data: {
      status, leaseUntil: null, imported,
      finishedAt: status === "QUEUED" ? null : now,
      ...(status === "QUEUED" ? { scheduledAt: new Date(now.getTime() + 5000 * 2 ** (job.attempts - 1)) } : {}),
    },
  });
  await tx.ingestionAttempt.update({
    where: { jobId_attempt: { jobId: job.id, attempt: job.attempts } },
    data: { finishedAt: now, outcome: status === "QUEUED" ? "RETRY" : status, message },
  });
}

export async function runOneJob(registry: ReadonlyMap<string, Connector> = connectors) {
  const db = database();
  const job = await claim(registry);
  if (!job) return false;
  const connector = registry.get(job.sourceId);
  try {
    const source = await db.source.findUniqueOrThrow({ where: { id: job.sourceId } });
    if (!source.enabled || !connector) {
      await db.$transaction(async tx => {
        if (await stillOwnsJob(tx, job)) await finish(tx, job, "CANCELLED", "Source disabled or connector unavailable");
      });
      return true;
    }
    const result = await scan(connector, source);
    await db.$transaction(async tx => {
      if (!await stillOwnsJob(tx, job)) return;
      const [current] = await tx.$queryRaw<{ enabled: boolean; staleAfterDays: number }[]>`
        SELECT "enabled", "staleAfterDays" FROM "Source" WHERE "id" = ${source.id} FOR UPDATE
      `;
      if (!current.enabled) {
        await finish(tx, job, "CANCELLED", "Source disabled during scanning");
        return;
      }
      const now = new Date();
      for (const row of result.records) await recordListing(tx, { ...source, ...current }, row, now);
      if (connector.exhaustive) {
        await tx.listing.updateMany({
          where: { sourceId: source.id, externalId: { notIn: result.records.map(row => row.externalId) } },
          data: { observation: "NOT_FOUND", lastCheckedAt: now },
        });
      }
      await tx.listing.updateMany({
        where: { sourceId: source.id, availability: { in: ["UNKNOWN", "AVAILABLE"] }, lastSeenAt: { lte: new Date(now.getTime() - current.staleAfterDays * 86_400_000) } },
        data: { availability: "STALE" },
      });
      await tx.source.update({ where: { id: source.id }, data: { cursor: result.nextCursor, lastSuccessAt: now } });
      await finish(tx, job, "SUCCEEDED", undefined, result.records.length);
    }, { timeout: 50_000 });
  } catch {
    await db.$transaction(async tx => {
      if (await stillOwnsJob(tx, job)) {
        await finish(tx, job, job.attempts < (connector?.maxAttempts ?? defaultMaxAttempts) ? "QUEUED" : "FAILED", "Source scan or import failed");
      }
    });
  }
  return true;
}
