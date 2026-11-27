# RentFinder

RentFinder is a student rental discovery prototype for Đà Nẵng, Vietnam. This first phase uses four fictional listings and illustrative interior photos. Availability is unknown. The sample source and reporting flow are for local testing.

## Start locally

Requires Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Run `npm test` for the search tests, `npm run check` for TypeScript, and `npm run build` followed by `npm start` for a production-mode smoke test. Phase 1 requires no environment variables.

## Explore the prototype

- Choose English, Tiếng Việt, or Русский in the language menu. Shared links retain the selected language, and rental prices remain in VND.
- Search for `Me Suot`, `Liên Chiểu`, `UEd`, or `Duy Tan`. Open Filters to set a VND budget, room type, amenity, or radius. Select a campus or diagram point before setting a radius. The URL stores search state.
- Open a room to see sample source details, availability and timestamps. The source link opens a fictional post. Saving a report stores the chosen reason in the current browser.
- Bookmark a room and open Saved. Select up to three rooms with the Compare checkboxes. Unknown charges remain visible as unknown.
- The map panel is a schematic, with approximate fixture pins and straight-line distances.

## Architecture and implementation plan

1. **Discovery.** A Next.js App Router frontend consumes typed fixtures and a shared search module. Local storage handles bookmarks and report previews. The room list stays beside a campus diagram on desktop and switches by tab on mobile. The sage and teal surfaces use inset search fields, raised listing cards, and visible control borders.
2. **Persistence and ingestion.** Add Prisma and PostgreSQL migrations and local Docker Compose. Run a separate worker with a durable queue, typed connector contract, fixture importer, listing-link submission and source-level freshness rules. Add a live adapter after its access and reuse rights are established.
3. **Maps and operations.** Replace the schematic through a map provider interface. Add coverage-aware geocoding, server-side reports, stale and duplicate review, and authenticated and authorized administration.
4. **Hardening.** Validate ingestion and authorization, verify accessibility and performance against the production stack, and document deployment and source operations.

## Asset credits

The illustrative photos come from Unsplash. The photo IDs in file order are `1522708323590-d24dbb6b0267`, `1505693416388-ac5ce068fe85`, `1484154218962-a197022b5858`, and `1524758631624-e2822e304c36`. [Unsplash License](https://unsplash.com/license)

Report feedback uses the [React Bits Fade Content component](https://reactbits.dev/animations/fade-content), distributed by [React Bits under MIT + Commons Clause](https://github.com/DavidHDev/react-bits), with reduced-motion users receiving immediate text feedback.
