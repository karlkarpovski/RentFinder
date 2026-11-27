import { NextResponse, type NextRequest } from "next/server";
import { adminAuthorized, adminConfigured } from "./lib/admin-auth";

export function proxy(request: NextRequest) {
  if (!adminConfigured()) return new NextResponse(null, { status: 404 });
  if (!adminAuthorized(request.headers.get("authorization"))) {
    return new NextResponse("Admin credentials required", {
      status: 401,
      headers: { "WWW-Authenticate": 'Basic realm="RentFinder operations", charset="UTF-8"', "Cache-Control": "no-store" },
    });
  }
  const response = NextResponse.next();
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export const config = { matcher: "/admin/:path*" };
