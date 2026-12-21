# Cloud deployment checklist

This repository contains the application and a Cloudflare Worker/D1 backend definition. No local installation is required for normal use, but the cloud provider resources must exist before the live API can run.

## 1. Enable the website

1. Open **Settings → Pages** in the GitHub repository.
2. Under **Build and deployment**, choose **GitHub Actions** as the source.
3. Re-run the **Deploy INFOMESH** workflow from the Actions tab if it does not automatically retry.

The first attempt failed at GitHub's Pages configuration step because Pages had not yet been enabled for this repository. The source files were committed; the site was not yet published.

## 2. Create the free-tier database

1. Sign in to Cloudflare and open **Workers & Pages → D1**.
2. Create a database named `infomesh`.
3. Copy its database ID into `wrangler.toml`, replacing `REPLACE_WITH_CLOUDFLARE_D1_DATABASE_ID`.
4. Apply `migrations/0001_initial.sql`, then `migrations/0002_lazy_discovery.sql`, to that D1 database using the Cloudflare dashboard's SQL console or Wrangler from a cloud development environment.

The migrations create source records, graph nodes, page captures, page sections, evidence-backed relationships, a bounded discovery queue and per-website indexing state. They store provenance separately from the visible graph.

## 3. Deploy the API

Deploy `worker/index.js` as a Cloudflare Worker named `infomesh-api` and bind the D1 database using the binding name **DB**. The binding and migration directory are already described in `wrangler.toml`.

The API keeps public reads bounded. Website pages and page sections are discovered only when that exact website or page is entered in the 3D map. It reads a site's robots.txt first and respects Allow/Disallow rules. Page discovery now has three independent sources, in order: same-origin sitemaps, links found on the site's public homepage, and the latest Common Crawl CDXJ URL index. Results are deduplicated, restricted to the website's own HTTPS origin, filtered to HTML routes, and capped at 24 pages per expansion. Individual page HTML is capped at 256 KB, and only short text snippets (up to 18 words per extracted passage) are stored. This means sites without sitemaps can still reveal pages through their navigation or Common Crawl's previous captures. Common Crawl may be incomplete or out of date; it is an additional source, not a guarantee.

The protected `POST /api/discover` endpoint accepts one public HTTPS website's metadata and automatically creates or reuses its category, subcategory, website node and discovery-queue entry. It requires the Cloudflare Worker secret `INGEST_TOKEN`; do not put this secret in `config.js` or browser code. Set it as a Worker secret before using an external discovery adapter. Unknown topics are filed under an automatically created `Emerging Knowledge` category and a generated topic subcategory until classification improves.

The API exposes these bounded reads and protected ingestion:
- `GET /api/health` — service and database status.
- `GET /api/roots?limit=32` — top-level categories only.
- `GET /api/children?parent_id=<id>&limit=32` — direct children of one category, topic, website or page; does not fetch sibling branches.
- `GET /api/graph?limit=150` — diagnostic graph snapshot (not used by the zoom renderer).
- `GET /api/search?q=term` — basic indexed text search.
- `POST /api/discover` — protected single-site metadata intake.
- `POST /api/discover/batch` — protected intake of up to 25 websites per request; each site is deduplicated and classified automatically.

No unauthenticated crawl or write endpoint is exposed. The ingestion routes require the Worker-only `INGEST_TOKEN`; public page expansion is read-triggered, bounded and robots-aware.

## 4. Connect the visual client

Set `window.INFOMESH_API_BASE` in `config.js` to the deployed Worker origin, for example `https://infomesh-api.<your-account>.workers.dev`. Leave it blank to keep the sample graph active.

When the API base is blank, the client uses the bundled demonstration graph. When configured, it requests only the current node's direct children as the user zooms in. Each layer is capped and the visual renderer disposes the previous branch when zooming out.

## Cost and safety

The architecture is designed around free tiers, but providers can change quotas and may charge for usage beyond included limits. Keep usage within the current free allowances and do not add a payment method just to make this prototype work. No paid AI API is required.

Only collect public pages where access is permitted. Before any crawler is enabled, it must honour robots.txt, site terms, rate limits, content-type and size limits, and must never bypass authentication or paywalls.


## Scale and source strategy

INFOMESH does not load a global URL catalogue into the browser. The scene keeps major category landmarks as low-detail panels, expands only the current branch, and disposes deep panels when the user zooms away. Each API layer is paginated and bounded; the client uses the visible branch rather than requesting a full graph snapshot.

For large-scale public-web discovery, use an external crawl index such as Common Crawl's CDXJ or columnar URL index as a source adapter, not as a giant D1 import. Its December 2026 crawl contains about 2.36 billion page captures across about 35.5 million registered domains; those are pages and domains, not 2.36 billion distinct websites. Common Crawl's URL index is designed for analytical/bulk queries, while CDXJ is designed for individual URL lookups. See https://www.commoncrawl.org/url-index, https://commoncrawl.org/cdxj-index and https://www.commoncrawl.org/about.

D1 is the small metadata/control plane for this prototype, not a store for billions of page bodies. The free D1 plan has a 500 MB per-database limit, so the complete crawl corpus must remain in a suitable external index/object store and only the active metadata and requested branch should be served to the map. See https://developers.cloudflare.com/d1/platform/limits/ and https://developers.cloudflare.com/d1/best-practices/use-indexes/.

A full import of billions of records is deliberately not started by this repository: it would exceed the current free-tier storage/compute budget and would not be a responsible browser-startup task. The ingestion endpoint and lazy page discovery are the scalable entry points; a distributed Common Crawl adapter and object-storage backend are a separate infrastructure deployment, not something a static GitHub Pages build can perform by itself.


### Page discovery sources

- **Sitemap protocol:** best source when the publisher provides a complete sitemap or sitemap index.
- **Homepage link discovery:** fallback for sites without sitemaps; follows only public same-origin links exposed by the homepage.
- **Common Crawl CDXJ:** fallback for pages that were captured by Common Crawl but are not currently linked from the homepage. The adapter asks for a small, deduplicated set from the latest published crawl index; it does not bulk-download the crawl or repeatedly scan the index. Common Crawl asks clients not to overload its index service, so keep this to one bounded lookup when a website is first expanded.

The Common Crawl adapter discovers archived URL addresses. INFOMESH then attempts to fetch the current public page before extracting its sections; a historical URL that no longer works can appear as a page but may not have a live breakdown. The index also exposes WARC record locations for archived captures, which could support a later archived-content adapter, but parsing WARC records and storing historical text should be a separate tested feature.
