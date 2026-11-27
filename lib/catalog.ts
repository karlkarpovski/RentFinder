import { database } from "./db.ts";
import type { Listing, Source } from "../generated/prisma/client.ts";
import { demoCatalog, type Room } from "./listings.ts";
import { freshness } from "./ingestion/normalize.ts";

const availabilityLabels = { UNKNOWN: "Unknown", AVAILABLE: "Reported available", UNAVAILABLE: "Reported unavailable", STALE: "Stale" };
const precisionLabels = { EXACT: "Exact", APPROXIMATE: "Approximate", AREA_ONLY: "Area only" };

export function databaseConfigured() {
  return Boolean(process.env.DATABASE_URL);
}

function summarize(row: Listing & { source: Source }): Room {
  const provenance = row.provenance as { fields?: { monthlyRent?: string; area?: string } } | null;
  const ambiguous = provenance?.fields?.monthlyRent === "ambiguous" || provenance?.fields?.area === "ambiguous";
  const date = (value: Date) => value.toISOString().slice(0, 10);
  const availability = freshness(row.lastSeenAt, new Date(), row.source.staleAfterDays, row.availability);
  const image = row.imageReferences.find(url => /^\/rooms\/[0-3]\.jpg$/.test(url));
  return {
    id: row.id, title: row.title, description: row.description,
    rent: row.monthlyRent, deposit: row.deposit, charges: row.additionalCharges, area: row.area,
    address: row.address, district: row.district, campus: row.campus, type: row.roomType, amenities: row.amenities,
    coordinates: row.latitude !== null && row.longitude !== null ? { lat: row.latitude, lng: row.longitude } : null,
    image: image ?? null, sourceName: row.source.name, demo: row.source.isDemo, sourceUrl: row.originalUrl,
    precision: precisionLabels[row.locationPrecision], availability: availabilityLabels[availability],
    confidence: ambiguous ? "Some values need review" : row.source.isDemo ? "Sample data" : "See source",
    published: row.publishedAt ? date(row.publishedAt) : null,
    discovered: date(row.firstDiscoveredAt), checked: date(row.lastCheckedAt), seen: date(row.lastSeenAt),
  };
}

export async function getCatalog() {
  if (!databaseConfigured()) return demoCatalog;
  const rows = await database().listing.findMany({
    where: { source: { enabled: true }, hiddenAt: null }, include: { source: true },
    orderBy: [{ firstDiscoveredAt: "desc" }, { id: "asc" }], take: 500,
  });
  return rows.map(summarize);
}

export async function getRoom(id: string) {
  if (!databaseConfigured()) return demoCatalog.find(room => room.id === id) ?? null;
  const row = await database().listing.findFirst({
    where: { id, source: { enabled: true }, hiddenAt: null }, include: { source: true },
  });
  return row ? summarize(row) : null;
}
