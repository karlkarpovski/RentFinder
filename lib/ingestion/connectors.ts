import { rooms } from "../listings.ts";

export type SourceRecord = {
  externalId: string;
  originalUrl: string;
  canonicalUrl: string;
  title: string;
  description: string | null;
  priceText: string | null;
  areaText: string | null;
  deposit: number | null;
  additionalCharges: string | null;
  roomType: string | null;
  amenities: string[];
  address: string | null;
  district: string | null;
  campus: number | null;
  coordinates: { lat: number; lng: number } | null;
  locationPrecision: "EXACT" | "APPROXIMATE" | "AREA_ONLY";
  publishedAt: Date | null;
  observedAt?: Date;
  availability: "UNKNOWN" | "AVAILABLE" | "UNAVAILABLE";
  images: string[];
};

export interface Connector {
  id: string;
  name: string;
  supportedDomains: readonly string[];
  access: "fixture" | "licensed-api" | "licensed-feed";
  permittedUsage: string;
  minIntervalMs: number;
  maxAttempts: number;
  // Full snapshots may record absences only after all pages complete.
  exhaustive: boolean;
  fetchPage(input: { cursor: string | null; page: string | null; signal: AbortSignal }): Promise<{
    records: SourceRecord[];
    nextPage: string | null;
    nextCursor: string | null;
  }>;
}

export const fixtureConnector: Connector = {
  id: "demo", name: "RentFinder demo fixtures", supportedDomains: [],
  access: "fixture", permittedUsage: "Fictional listings and licensed illustrative photos for development.",
  minIntervalMs: 0, maxAttempts: 3, exhaustive: true,
  async fetchPage({ page, signal }) {
    signal.throwIfAborted();
    const offset = page === null ? 0 : Number(page);
    const records = rooms.slice(offset, offset + 2).map(room => ({
      externalId: room.id, originalUrl: "/sample-source/" + room.id, canonicalUrl: "/sample-source/" + room.id,
      title: room.title, description: room.description, priceText: room.rent === null ? null : room.rent + " ₫/tháng",
      areaText: room.area === null ? null : room.area + " m²", deposit: room.deposit,
      additionalCharges: room.charges, roomType: room.type, amenities: room.amenities,
      address: room.address, district: room.district, campus: room.campus,
      coordinates: { lat: room.lat, lng: room.lng }, locationPrecision: "APPROXIMATE" as const,
      publishedAt: null, observedAt: new Date(room.checked), availability: "UNKNOWN" as const,
      images: ["/rooms/" + room.photo + ".jpg"],
    }));
    return { records, nextPage: offset + 2 < rooms.length ? String(offset + 2) : null, nextCursor: null };
  },
};

export const connectors: ReadonlyMap<string, Connector> = new Map([[fixtureConnector.id, fixtureConnector]]);
