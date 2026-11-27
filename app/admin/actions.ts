"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { adminAuthorized } from "../../lib/admin-auth";
import { database } from "../../lib/db";
import { enqueueFixtures } from "../../lib/ingestion/worker";

function field(data: FormData, name: string) {
  const value = data.get(name);
  if (typeof value !== "string" || !/^[a-zA-Z0-9-]{1,100}$/.test(value)) throw new Error("Invalid operation input");
  return value;
}

export async function updateOperations(data: FormData) {
  if (!adminAuthorized((await headers()).get("authorization"))) throw new Error("Authorization required");
  const operation = field(data, "operation");
  const id = field(data, "id");
  const db = database();
  switch (operation) {
    case "source-enable":
    case "source-disable":
      await db.source.update({ where: { id }, data: { enabled: operation === "source-enable" } });
      break;
    case "source-scan":
      if (id !== "demo" || !await enqueueFixtures()) throw new Error("Source cannot be queued");
      break;
    case "hide-listing":
    case "restore-listing":
      await db.listing.update({ where: { id }, data: { hiddenAt: operation === "hide-listing" ? new Date() : null } });
      break;
    case "accept-duplicate":
    case "reject-duplicate":
      await db.duplicateCandidate.updateMany({
        where: { leftId: id, rightId: field(data, "other"), status: "PENDING" },
        data: { status: operation === "accept-duplicate" ? "ACCEPTED" : "REJECTED" },
      });
      break;
    case "accept-submission":
    case "reject-submission":
      await db.linkSubmission.updateMany({
        where: { id, status: "PENDING" },
        data: { status: operation === "accept-submission" ? "ACCEPTED" : "REJECTED" },
      });
      break;
    case "accept-report":
    case "reject-report":
      await db.$transaction(async tx => {
        const rows = await tx.listingReport.updateManyAndReturn({
          where: { id, status: "PENDING" },
          data: { status: operation === "accept-report" ? "ACCEPTED" : "REJECTED", reviewedAt: new Date() },
          select: { listingId: true, reason: true },
        });
        if (operation === "accept-report" && rows[0]?.reason === "Removal request") {
          await tx.listing.update({ where: { id: rows[0].listingId }, data: { hiddenAt: new Date() } });
        }
      });
      break;
    default:
      throw new Error("Unknown admin operation");
  }
  revalidatePath("/admin");
}
