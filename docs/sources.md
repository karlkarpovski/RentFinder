# Source integration

## Current sources

The `demo` connector in `lib/ingestion/connectors.ts` imports fictional entries from the bundled catalog in two pages. It makes no network requests. After the first opt-in enqueue, source enablement lives in the `Source` row. To pause intake and hide that source from discovery, set its `enabled` column to false through a privileged PostgreSQL connection. A worker rechecks that flag before storing a scan. To resume, explicitly enable the source and enqueue a new scan.

No live connector is enabled. The public policies reviewed for Batdongsan.com.vn and Chợ Tốt did not establish permission for RentFinder to collect and republish their listings. Obtain an approved API or feed agreement and credentials, documented quotas, and written permission for each field and image before connecting either source.

- [Batdongsan.com.vn operating rules](https://batdongsan.com.vn/quy-dinh-su-dung)
- [Chợ Tốt service terms](https://trogiup.chotot.com/nguoi-mua/thoa-thuan-cung-cap-va-su-dung-dich-vu-mang-xa-hoi-chotot-com/)

## Manual link submissions

Set `SUBMISSION_HOSTS` to a comma-separated list of exact HTTPS hostnames with an authorized manual review process. The app displays a submission form when PostgreSQL and the allowlist are both configured. `POST /api/submissions` validates a bounded JSON request, strips URL query and fragment data, limits accepted submissions across all web processes, and saves each canonical URL once in `LinkSubmission`. Choose sources with stable path-based listing IDs. Submitted links remain private and pending until an operator reviews them through an authorized database connection. Submission does not fetch, resolve, publish, or grant permission to reuse content.

## Add an authorized connector

1. Record the owner, allowed endpoints, access method, authorization and display permissions, rate limits, retention requirements, attribution, and source-specific stale threshold. Provision credentials for the worker.
2. Implement the connector contract with a stable external ID, normalized source record, explicit unknowns, pagination, cursor, and abort support. Only mark a scan exhaustive when every active listing is represented across the completed pages.
3. Before any network connector ships, add and test a dedicated fetch layer with host and resolved-address enforcement on every request and redirect, HTTPS, redirect limits, content and size limits, and timeouts. Keep public submission URLs outside automated retrieval.
4. Register the connector and add an operator-approved enqueue path. Insert a disabled `Source` row first. Run it against a licensed test feed before enabling it.
5. Review `IngestionJob` and `IngestionAttempt` for worker results. Incomplete scans never mark individual posts missing. A completed exhaustive scan can mark a post not found while preserving its last-seen timestamp. Only an explicit source signal marks the listing unavailable. Possible duplicates remain review candidates. Imported text is rendered as text and the preview uses only bundled images.

The current worker processes one active job per source, reclaims expired leases, and retries failures with a bounded attempt count and backoff. It advances the source cursor only after the complete scan and catalog changes commit together. Use the authenticated `/admin` panel to manage source enablement, queue demo ingestion, inspect runs, and review reports, submissions, and duplicate candidates. Confirmed duplicates remain separate records for operator review.
