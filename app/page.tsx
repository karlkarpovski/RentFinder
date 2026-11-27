import { Suspense } from "react";
import { databaseConfigured, getCatalog } from "../lib/catalog";
import { submissionHosts } from "../lib/submissions";
import Discovery from "./discovery";
import { tileProvider } from "../lib/maps";

export const dynamic = "force-dynamic";

export default async function Home() {
  const catalog = await getCatalog();
  const submissionEnabled = databaseConfigured() && submissionHosts().size > 0;
  return <Suspense fallback={<main id="main">Loading rooms…</main>}><Discovery catalog={catalog} submissionEnabled={submissionEnabled} mapProvider={tileProvider()}/></Suspense>;
}
