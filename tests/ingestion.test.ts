import assert from "node:assert/strict";
import test from "node:test";
import { duplicateMatch, freshness, parseArea, parseRent } from "../lib/ingestion/normalize.ts";
import { canonicalSubmission, readSubmissionBody } from "../lib/submissions.ts";

test("Vietnamese rent and area preserve uncertainty", () => {
  for (const [raw, expected] of [["2,8 triệu/tháng", 2800000], ["3.5 tr/tháng", 3500000], ["750k", 750000], ["2.800.000 ₫/tháng", 2800000]] as const) {
    assert.deepEqual(parseRent(raw), { value: expected, confidence: "explicit" });
  }
  assert.deepEqual(parseRent("2–4 triệu/tháng"), { value: null, confidence: "ambiguous" });
  assert.deepEqual(parseRent(null), { value: null, confidence: "missing" });
  assert.deepEqual(parseArea("22,5 m²"), { value: 22.5, confidence: "explicit" });
  assert.deepEqual(parseArea("20-25 m2"), { value: null, confidence: "ambiguous" });
  assert.deepEqual(parseArea(""), { value: null, confidence: "missing" });
});

test("deduplication requires multiple known matching fields across different links", () => {
  const room = { canonicalUrl: "https://example.com/1", normalizedTitle: "private room", normalizedDistrict: "lien chieu", monthlyRent: 2800000, area: 22, roomType: "Private room" };
  assert.equal(duplicateMatch(room, room)?.confidence, 1);
  const other = { ...room, canonicalUrl: "https://example.com/2" };
  assert.equal(duplicateMatch(room, other)?.confidence, 0.75);
  assert.equal(duplicateMatch(room, { ...other, area: 23 }), null);
  assert.equal(duplicateMatch({ ...room, area: null }, { ...other, area: null }), null);
});

test("freshness honors the source age threshold and explicit unavailability", () => {
  const checked = new Date("2026-11-01T00:00:00Z");
  const now = new Date("2026-11-15T00:00:00Z");
  assert.equal(freshness(checked, now, 14, "UNKNOWN"), "STALE");
  assert.equal(freshness(checked, now, 15, "AVAILABLE"), "AVAILABLE");
  assert.equal(freshness(checked, now, 14, "UNAVAILABLE"), "UNAVAILABLE");
  assert.equal(freshness(now, now, 14, "UNKNOWN"), "UNKNOWN");
});

test("only exact HTTPS listing hosts are accepted, without query or fragment", () => {
  const hosts = new Set(["example.com", "127.0.0.1", "[::1]", "service.internal"]);
  assert.equal(canonicalSubmission("https://example.com/rental/abc?ref=share#photo", hosts), "https://example.com/rental/abc");
  for (const url of ["http://example.com/rental", "https://example.com:8443/rental", "https://example.com@other.com/rental", "https://sub.example.com/rental", "https://127.0.0.1/rental", "https://[::1]/rental", "https://service.internal/rental", "https://example.com/"]) {
    assert.equal(canonicalSubmission(url, hosts), null);
  }
});

test("submission reader rejects non-JSON and oversized bodies", async () => {
  await assert.rejects(readSubmissionBody(new Request("http://example.com", { method: "POST", body: "text" })));
  const body = (value: string) => new Request("http://example.com", { method: "POST", body: JSON.stringify({ url: value }), headers: { "content-type": "application/json" } });
  await assert.rejects(readSubmissionBody(body("x".repeat(5000))));
  assert.deepEqual(await readSubmissionBody(body("https://example.com/listing")), { url: "https://example.com/listing" });
});
