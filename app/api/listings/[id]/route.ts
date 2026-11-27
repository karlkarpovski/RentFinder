import { getRoom } from "../../../../lib/catalog";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const listing = await getRoom(id);
    return listing ? Response.json({ listing }) : Response.json({ error: "Listing not found" }, { status: 404 });
  } catch {
    return Response.json({ error: "Listings temporarily unavailable" }, { status: 503 });
  }
}
