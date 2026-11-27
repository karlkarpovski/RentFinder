import "dotenv/config";
import { setTimeout as delay } from "node:timers/promises";
import { database } from "../lib/db.ts";
import { enqueueFixtures, runOneJob } from "../lib/ingestion/worker.ts";

const command = process.argv[2];
let stopping = false;
process.on("SIGINT", () => { stopping = true; });
process.on("SIGTERM", () => { stopping = true; });

try {
  if (command === "enqueue-fixtures") {
    const id = await enqueueFixtures();
    if (!id) throw new Error("Demo source disabled");
    console.log("Demo ingestion job " + id);
  } else if (command === "once") {
    const worked = await runOneJob();
    console.log(worked ? "Processed an ingestion job" : "No ingestion job ready");
  } else if (command === "worker") {
    while (!stopping) {
      try {
        if (!await runOneJob()) await delay(1000);
      } catch {
        console.error("Ingestion worker could not reach or update PostgreSQL");
        await delay(5000);
      }
    }
  } else {
    throw new Error("Use enqueue-fixtures, once, or worker");
  }
} catch {
  console.error("Ingestion command failed. Check the database and source configuration.");
  process.exitCode = 1;
} finally {
  if (process.env.DATABASE_URL) await database().$disconnect();
}
