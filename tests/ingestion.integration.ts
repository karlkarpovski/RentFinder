import assert from "node:assert/strict";
import test from "node:test";
import { database } from "../lib/db.ts";
import { fixtureConnector, type Connector } from "../lib/ingestion/connectors.ts";
import { enqueueFixtures, runOneJob } from "../lib/ingestion/worker.ts";
import { rooms } from "../lib/listings.ts";

test("PostgreSQL ingestion handles concurrent claims, retries, and missing listings", async () => {
  const url = process.env.TEST_DATABASE_URL;
  if (!url || new URL(url).pathname !== "/rentfinder_test") throw new Error("Use a clean rentfinder_test database");
  process.env.DATABASE_URL = url;
  process.env.INGEST_DEMO_FIXTURES = "true";
  const db = database();
  const roomId = rooms[0].id;
  const roomState = () => db.listing.findUniqueOrThrow({ where: { id: roomId } });
  async function enqueue() {
    const id = await enqueueFixtures();
    assert.ok(id);
    return id;
  }

  try {
    const [first, same] = await Promise.all([enqueue(), enqueue()]);
    assert.equal(first, same);
    assert.deepEqual((await Promise.all([runOneJob(), runOneJob()])).sort(), [false, true]);
    assert.equal((await db.ingestionJob.findUniqueOrThrow({ where: { id: first } })).status, "SUCCEEDED");
    assert.equal(await db.listing.count({ where: { sourceId: "demo" } }), rooms.length);
    const original = await roomState();
    assert.equal(original.monthlyRent, rooms[0].rent);
    assert.notEqual(original.availability, "UNAVAILABLE");

    const next = await enqueue();
    assert.notEqual(next, first);
    await runOneJob();
    assert.equal(await db.listing.count({ where: { sourceId: "demo" } }), rooms.length);
    assert.deepEqual((await roomState()).firstDiscoveredAt, original.firstDiscoveredAt);

    const interrupted = await enqueue();
    const failed: Connector = { ...fixtureConnector, async fetchPage(input) {
      if (input.page === null) return fixtureConnector.fetchPage(input);
      throw new Error("Simulated connector interruption");
    } };
    await runOneJob(new Map([[failed.id, failed]]));
    const retry = await db.ingestionJob.findUniqueOrThrow({ where: { id: interrupted }, include: { runs: true } });
    assert.equal(retry.status, "QUEUED");
    assert.equal(retry.runs[0].outcome, "RETRY");
    assert.deepEqual((await roomState()).lastCheckedAt, original.lastCheckedAt);
    assert.equal((await roomState()).observation, "SEEN");

    await db.ingestionJob.update({ where: { id: interrupted }, data: { scheduledAt: new Date(0) } });
    const missing: Connector = { ...fixtureConnector, async fetchPage(input) {
      const result = await fixtureConnector.fetchPage(input);
      return { ...result, records: result.records.filter(row => row.externalId !== roomId) };
    } };
    await runOneJob(new Map([[missing.id, missing]]));
    const absent = await roomState();
    assert.equal(absent.observation, "NOT_FOUND");
    assert.notEqual(absent.availability, "UNAVAILABLE");
    assert.deepEqual(absent.lastSeenAt, original.lastSeenAt);

    await enqueue();
    await runOneJob();
    assert.equal((await roomState()).observation, "SEEN");
  } finally {
    await db.$disconnect();
  }
});
