# RentFinder

RentFinder is a student rental discovery prototype for Đà Nẵng, Vietnam. The included source provides four fictional listings and illustrative interior photos. The sample source and reporting flow are for local testing.

## Start locally

Requires Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). With no database URL, the app serves the bundled demo catalog. Run `npm test` for the unit tests, `npm run db:generate` and `npm run check` for TypeScript, and `npm run build` followed by `npm start` for a production-mode smoke test.

## Run with PostgreSQL

1. Copy `.env.example` to `.env`, then set `INGEST_DEMO_FIXTURES=true` to opt into the demo source.
2. Run `docker compose up -d --wait postgres` and `npm run db:migrate`.
3. Run `npm run ingest:fixtures` to enqueue the demo import, then `npm run ingest:once` to process it. Later runs update the same source/listing pair and preserve its first-discovered date.
4. Run `npm run dev`. The app and `GET /api/listings` and `GET /api/listings/:id` read PostgreSQL when `DATABASE_URL` is set. An empty or unavailable database stays visible as an empty state or error. Discovery currently filters the latest 500 enabled-source records.

Run `npm run worker` in a separate terminal for continuous queue polling. Use `npm run ingest:fixtures` whenever you want to enqueue another demo scan. Queue rows, retries, and attempt outcomes survive worker restarts. See the [source integration guide](docs/sources.md) for review and operations.

### Deploy

Install dependencies and run `npm run build` on the build host. Provision PostgreSQL separately, set `DATABASE_URL` on the release, web, and worker services, and run `npm run db:migrate` as the release step. Start the web process with `npm start` and the worker with `npm run worker`. The worker needs the TypeScript source and generated Prisma client from the build. Keep the local Compose credentials confined to local development. Configure secrets through the deployment environment.

### Test PostgreSQL ingestion

Create a disposable database named `rentfinder_test`. In the test shell, point both `DATABASE_URL` and `TEST_DATABASE_URL` to that database. Run `npm run db:generate`, `npm run db:migrate`, and `node --test tests/ingestion.integration.ts`.

## Explore the prototype

- Choose English, Tiếng Việt, or Русский in the language menu. Shared links retain the selected language, and rental prices remain in VND.
- Search for `Me Suot`, `Liên Chiểu`, `UEd`, or `Duy Tan`. Open Filters to set a VND budget, room type, amenity, or radius. Select a campus or diagram point before setting a radius. The URL stores search state.
- Open a room to see sample source details, availability and timestamps. The source link opens a fictional post. Saving a report stores the chosen reason in the current browser.
- Bookmark a room and open Saved. Select up to three rooms with the Compare checkboxes. Unknown charges remain visible as unknown.
- The interactive map shows approximate fixture pins and measures straight-line distance from a campus, a selected map point, or a place in the curated Đà Nẵng street and neighbourhood catalog. The place picker uses local data and leaves unsupported addresses unmatched.

## Source operations

With PostgreSQL configured, listing reports enter a private review queue. Set `ADMIN_USERNAME` and a random `ADMIN_PASSWORD` of at least 20 characters to enable `/admin`. Use HTTPS outside localhost. The panel can pause sources, enqueue demo scans, inspect attempts, review stale listings and possible duplicates, moderate suggested links, and approve removal requests. Approving a removal hides the listing from discovery and the public API. An operator can restore it.

The map defaults to OpenStreetMap's standard raster tiles for light use. Requests come directly from the browser as the map is viewed and follow browser caching. Set all three `MAP_TILE_*` values to switch raster providers. Review the provider's terms and quotas before deploying. [OpenStreetMap tile policy](https://operations.osmfoundation.org/policies/tiles/)

## Architecture and implementation plan

1. **Discovery.** A Next.js App Router frontend consumes typed fixtures and a shared search module. Local storage handles bookmarks and report previews. The room list stays beside a campus diagram on desktop and switches by tab on mobile. The sage and teal surfaces use inset search fields, raised listing cards, and visible control borders.
2. **Persistence and ingestion.** Prisma stores the catalog, queue, attempts, provenance, and duplicate candidates in PostgreSQL. The separate worker imports fixture pages and applies source-level freshness rules. The submission API queues allowlisted links for manual review. A live adapter requires documented access and reuse rights.
3. **Maps and operations.** Leaflet renders configurable tiles with attribution. The curated location picker and map selection share the city's coverage bounds. PostgreSQL stores reports and review decisions, and operators manage sources and moderation through protected pages.
4. **Hardening.** Validate ingestion and authorization, verify accessibility and performance against the production stack, and document deployment and source operations.

## Asset credits

The illustrative photos come from Unsplash. The photo IDs in file order are `1522708323590-d24dbb6b0267`, `1505693416388-ac5ce068fe85`, `1484154218962-a197022b5858`, and `1524758631624-e2822e304c36`. [Unsplash License](https://unsplash.com/license)

Report feedback uses the [React Bits Fade Content component](https://reactbits.dev/animations/fade-content), distributed by [React Bits under MIT + Commons Clause](https://github.com/DavidHDev/react-bits), with reduced-motion users receiving immediate text feedback.
