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
4. Apply `migrations/0001_initial.sql` to that D1 database using the Cloudflare dashboard's SQL console or Wrangler from a cloud development environment.

The migration creates source records, graph nodes, page captures, page sections, evidence-backed relationships and a crawl queue. It stores provenance separately from the visible graph.

## 3. Deploy the API

Deploy `worker/index.js` as a Cloudflare Worker named `infomesh-api` and bind the D1 database using the binding name **DB**. The binding and migration directory are already described in `wrangler.toml`.

The API is intentionally read-only in this foundation:
- `GET /api/health` — service and database status.
- `GET /api/roots?limit=32` — top-level categories only.\n- `GET /api/children?parent_id=<id>&limit=32` — direct children of one category, topic, website or page; does not fetch sibling branches.\n- `GET /api/graph?limit=150` — diagnostic graph snapshot (not used by the zoom renderer).
- `GET /api/search?q=term` — basic indexed text search.

No public crawl or write endpoint is enabled yet. This avoids exposing an unauthenticated URL-ingestion service before rate limits, robots checks, abuse controls and crawl policies are in place.

## 4. Connect the visual client

Set `window.INFOMESH_API_BASE` in `config.js` to the deployed Worker origin, for example `https://infomesh-api.<your-account>.workers.dev`. Leave it blank to keep the sample graph active.

When the API base is blank, the client uses the bundled demonstration graph. When configured, it requests only the current node's direct children as the user zooms in. Each layer is capped and the visual renderer disposes the previous branch when zooming out.

## Cost and safety

The architecture is designed around free tiers, but providers can change quotas and may charge for usage beyond included limits. Keep usage within the current free allowances and do not add a payment method just to make this prototype work. No paid AI API is required.

Only collect public pages where access is permitted. Before any crawler is enabled, it must honour robots.txt, site terms, rate limits, content-type and size limits, and must never bypass authentication or paywalls.
