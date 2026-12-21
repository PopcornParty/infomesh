import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const sql = await readFile(new URL("../migrations/0001_initial.sql", import.meta.url), "utf8");
const lazySql = await readFile(new URL("../migrations/0002_lazy_discovery.sql", import.meta.url), "utf8");
const requiredTables = ["sources", "nodes", "page_captures", "page_sections", "relationships", "crawl_queue", "schema_migrations"];

test("initial migration creates every core evidence graph table", () => {
  for (const table of requiredTables) assert.match(sql, new RegExp("CREATE TABLE IF NOT EXISTS " + table + "\\b"));
});
test("relationships preserve provenance and confidence", () => {
  assert.match(sql, /confidence REAL NOT NULL DEFAULT 1\.0 CHECK\(confidence >= 0 AND confidence <= 1\)/);
  assert.match(sql, /evidence_capture_id TEXT REFERENCES page_captures\(id\)/);
  assert.match(sql, /source_id TEXT REFERENCES sources\(id\)/);
  assert.match(sql, /evidence_excerpt TEXT NOT NULL/);
});
test("crawl queue has bounded lifecycle states and retry metadata", () => {
  assert.match(sql, /'queued','processing','complete','blocked','failed'/);
  assert.match(sql, /attempts INTEGER NOT NULL DEFAULT 0/);
  assert.match(sql, /last_error TEXT NOT NULL DEFAULT ''/);
});
test("graph lookups have supporting indexes", () => {
  for (const index of ["idx_nodes_label", "idx_relationships_from", "idx_relationships_to", "idx_queue_ready"]) assert.match(sql, new RegExp("CREATE INDEX IF NOT EXISTS " + index));
});

test("hierarchical graph queries have composite parent and child indexes", () => {
  assert.ok(sql.includes("idx_relationships_parent_type ON relationships(from_node, relationship_type, to_node)"));
  assert.ok(sql.includes("idx_relationships_child_type ON relationships(to_node, relationship_type, from_node)"));
});


test("lazy discovery migration adds bounded website state and ingestion queue", () => {
  assert.match(lazySql, /CREATE TABLE IF NOT EXISTS website_index_state/);
  assert.match(lazySql, /CREATE TABLE IF NOT EXISTS discovery_queue/);
  assert.match(lazySql, /idx_discovery_queue_ready/);
  assert.match(lazySql, /'queued','processing','complete','blocked','failed'/);
});
