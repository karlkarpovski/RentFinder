import { Suspense } from "react";
import Discovery from "./discovery";

export default function Home() {
  return <Suspense fallback={<main id="main">Loading rooms…</main>}><Discovery /></Suspense>;
}
