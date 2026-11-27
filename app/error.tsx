"use client";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return <main id="main" className="shell detail"><h1>Rooms could not load</h1><button onClick={reset}>Try again</button></main>;
}
