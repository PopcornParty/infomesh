# INFOMESH — The Living Internet

A cloud-hosted experiment in representing public web knowledge as a navigable, evidence-backed graph.

## Current foundation

- Responsive Three.js interface prototype with desktop and mobile controls.
- Read-only Cloudflare Worker API for health, graph and keyword search.
- Initial D1 relational schema and migration for sources, nodes, page captures, sections, relationships and crawl queue.
- Automated JavaScript and SQLite migration checks.

The interface still uses illustrative sample data unless a Worker API is deployed and configured. The schema exists, but the database and Worker have not yet been deployed. INFOMESH is **not a live web index** and has not yet crawled pages.

## Constraints

- £0 budget: no paid APIs or services.
- Browser-based on phones and computers; no local installation or local server.
- Public and permitted sources only. Respect robots.txt, site terms, rate limits, copyright, privacy and access controls.
- Every production fact and relationship must retain provenance: canonical URL, capture time, content hash and extraction method.
- No claims of complete-web coverage or superiority without measured evidence.

## Planned system

1. Controlled public URL intake and permitted sitemap discovery.
2. Extraction of metadata, headings, sections, links and structured entities.
3. Evidence store for pages, versions, sections, entities and typed relationships.
4. Retrieval API for keyword search, graph neighbourhoods and evidence inspection.
5. Progressive 3D rendering with level-of-detail and mobile touch controls.
6. Tests for parsing, canonicalisation, deduplication, graph integrity and retrieval.

Start with a small indexed relational data model. Add semantic retrieval or a graph database only when measured requirements justify it.

## Deployment

See [the cloud deployment guide](docs/CLOUD_DEPLOYMENT.md) for GitHub Pages and Cloudflare setup. Deployment requires a D1 database ID and Cloudflare configuration; no Worker or database is live yet.

## Roadmap

- [x] Responsive interface and interactive graph prototype.
- [x] Initial cloud database schema and migration.
- [x] Read-only Worker API foundation.
- [ ] Deploy GitHub Pages frontend.
- [ ] Deploy Cloudflare Worker and D1 database.
- [ ] First permitted URL capture and extraction pipeline.
- [ ] Replace sample data with verified API-backed graph.
- [ ] Incremental refresh and freshness tracking.
- [ ] Retrieval and rendering benchmarks.
