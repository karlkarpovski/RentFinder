import type { Prisma } from "../generated/prisma/client.ts";

export async function takeBudget(tx: Prisma.TransactionClient, key: string, max: number) {
  const rows = await tx.$queryRaw<{ count: number }[]>`
    INSERT INTO "RequestBudget" ("key", "windowStart", "count")
    VALUES (${key}, NOW(), 1)
    ON CONFLICT ("key") DO UPDATE SET
      "windowStart" = CASE WHEN "RequestBudget"."windowStart" <= NOW() - INTERVAL '1 minute' THEN NOW() ELSE "RequestBudget"."windowStart" END,
      "count" = CASE WHEN "RequestBudget"."windowStart" <= NOW() - INTERVAL '1 minute' THEN 1 ELSE "RequestBudget"."count" + 1 END
    WHERE "RequestBudget"."windowStart" <= NOW() - INTERVAL '1 minute' OR "RequestBudget"."count" < ${max}
    RETURNING "count"
  `;
  return rows.length > 0;
}
