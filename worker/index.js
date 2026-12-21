const JSON_HEADERS = { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" };
const MAX_LIMIT = 250;
function json(data, status = 200) { return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS }); }
function clampInt(value, fallback, max = MAX_LIMIT) { const n = Number.parseInt(value, 10); return Number.isFinite(n) && n > 0 ? Math.min(n, max) : fallback; }
function cleanText(value, max = 300) { return typeof value === "string" ? value.trim().slice(0, max) : ""; }
function cors(request, response) {
  const origin = request.headers.get("Origin");
  const headers = new Headers(response.headers);
  headers.set("access-control-allow-methods", "GET, OPTIONS");
  headers.set("access-control-allow-headers", "content-type");
  headers.set("vary", "Origin");
  if (origin && /^https:\/\/(?:popcornparty\.github\.io|infomesh\.[a-z0-9.-]+)$/.test(origin)) headers.set("access-control-allow-origin", origin);
  return new Response(response.body, { status: response.status, headers });
}
async function route(request, env) {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: { "access-control-allow-methods": "GET, OPTIONS", "access-control-allow-headers": "content-type" } });
  if (request.method !== "GET") return json({ error: "method_not_allowed" }, 405);
  if (!env.DB) return json({ error: "database_not_configured" }, 503);
  const url = new URL(request.url);
  if (url.pathname === "/api/health") {
    const result = await env.DB.prepare("SELECT COUNT(*) AS nodes FROM nodes").first();
    return json({ ok: true, service: "infomesh-api", database: "connected", nodes: result?.nodes ?? 0, mode: "read-only-foundation" });
  }
  if (url.pathname === "/api/graph") {
    const limit = clampInt(url.searchParams.get("limit"), 150);
    const rows = await env.DB.prepare("SELECT id, label, node_type, description, canonical_url, updated_at FROM nodes ORDER BY label COLLATE NOCASE LIMIT ?").bind(limit).all();
    const edges = await env.DB.prepare("SELECT id, from_node, to_node, relationship_type, confidence, source_id FROM relationships ORDER BY id LIMIT ?").bind(limit * 4).all();
    return json({ nodes: rows.results ?? [], edges: edges.results ?? [], count: rows.results?.length ?? 0, limit, generated_at: new Date().toISOString() });
  }
  if (url.pathname === "/api/search") {
    const q = cleanText(url.searchParams.get("q"), 120);
    if (q.length < 2) return json({ error: "query_too_short", message: "Enter at least two characters." }, 400);
    const limit = clampInt(url.searchParams.get("limit"), 30, 100);
    const term = "%" + q.replace(/[\\%_]/g, "\\$&") + "%";
    const rows = await env.DB.prepare("SELECT id, label, node_type, description, canonical_url FROM nodes WHERE label LIKE ? ESCAPE '\\' OR description LIKE ? ESCAPE '\\' ORDER BY CASE WHEN label LIKE ? ESCAPE '\\' THEN 0 ELSE 1 END, label COLLATE NOCASE LIMIT ?").bind(term, term, q + "%", limit).all();
    return json({ query: q, results: rows.results ?? [], count: rows.results?.length ?? 0 });
  }
  return json({ error: "not_found" }, 404);
}
export default {
  async fetch(request, env) {
    try { return cors(request, await route(request, env)); }
    catch (error) { console.error("INFOMESH API error", error); return json({ error: "internal_error" }, 500); }
  }
};