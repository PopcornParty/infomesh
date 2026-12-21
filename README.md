# INFOMESH — The Living Internet

A cloud-hosted experiment in representing public web knowledge as a navigable, evidence-backed graph.

## Foundation 01

This is a responsive interface prototype with a small interactive Three.js graph, search over the example nodes, and connected-node inspection. It supports desktop pointer controls and mobile touch input.

**It is not a live web index.** The sample graph is illustrative. The listed source URLs have not been crawled or verified by INFOMESH.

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

## Roadmap

- [x] Responsive interface and interactive graph prototype.
- [ ] Cloud database schema and migrations.
- [ ] First permitted URL capture and extraction pipeline.
- [ ] Evidence-backed graph API.
- [ ] Replace sample data with API-backed graph.
- [ ] Incremental refresh and freshness tracking.
- [ ] Retrieval and rendering benchmarks.
