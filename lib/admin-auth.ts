import { createHash, timingSafeEqual } from "node:crypto";

const digest = (value: string) => createHash("sha256").update(value).digest();

export function adminConfigured() {
  return Boolean(process.env.DATABASE_URL && process.env.ADMIN_USERNAME && (process.env.ADMIN_PASSWORD?.length ?? 0) >= 20);
}

export function adminAuthorized(authorization: string | null) {
  if (!adminConfigured() || !authorization || authorization.length > 2048) return false;
  const match = /^Basic ([A-Za-z0-9+/]+={0,2})$/i.exec(authorization);
  if (!match) return false;
  const supplied = Buffer.from(match[1], "base64").toString("utf8");
  return timingSafeEqual(digest(supplied), digest(process.env.ADMIN_USERNAME + ":" + process.env.ADMIN_PASSWORD));
}
