import { getCatalog } from "../../../lib/catalog";
import { searchRooms } from "../../../lib/listings";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  if ((query.get("q")?.length ?? 0) > 250) return Response.json({ error: "Search text too long" }, { status: 400 });
  try {
    return Response.json({ listings: searchRooms(query, await getCatalog()) });
  } catch {
    return Response.json({ error: "Listings temporarily unavailable" }, { status: 503 });
  }
}
