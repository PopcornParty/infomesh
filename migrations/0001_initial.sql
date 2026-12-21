PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS sources (
  id TEXT PRIMARY KEY,
  canonical_url TEXT NOT NULL UNIQUE,
  domain TEXT NOT NULL,
  source_type TEXT NOT NULL DEFAULT 'web',
  robots_checked_at TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS nodes (
  id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  node_type TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  canonical_url TEXT,
  source_id TEXT REFERENCES sources(id),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_nodes_label ON nodes(label COLLATE NOCASE);
CREATE INDEX IF NOT EXISTS idx_nodes_type ON nodes(node_type);
CREATE INDEX IF NOT EXISTS idx_nodes_source ON nodes(source_id);

CREATE TABLE IF NOT EXISTS page_captures (
  id TEXT PRIMARY KEY,
  source_id TEXT NOT NULL REFERENCES sources(id),
  fetched_at TEXT NOT NULL,
  http_status INTEGER,
  content_type TEXT,
  content_hash TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  extractor_version TEXT NOT NULL,
  UNIQUE(source_id, content_hash)
);
CREATE INDEX IF NOT EXISTS idx_captures_source_date ON page_captures(source_id, fetched_at DESC);

CREATE TABLE IF NOT EXISTS page_sections (
  id TEXT PRIMARY KEY,
  capture_id TEXT NOT NULL REFERENCES page_captures(id) ON DELETE CASCADE,
  parent_section_id TEXT REFERENCES page_sections(id),
  heading TEXT NOT NULL DEFAULT '',
  body_text TEXT NOT NULL DEFAULT '',
  section_order INTEGER NOT NULL DEFAULT 0,
  content_hash TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sections_capture_order ON page_sections(capture_id, section_order);

CREATE TABLE IF NOT EXISTS relationships (
  id TEXT PRIMARY KEY,
  from_node TEXT NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
  to_node TEXT NOT NULL REFERENCES nodes(id) ON DELETE CASCADE,
  relationship_type TEXT NOT NULL,
  confidence REAL NOT NULL DEFAULT 1.0 CHECK(confidence >= 0 AND confidence <= 1),
  evidence_capture_id TEXT REFERENCES page_captures(id),
  source_id TEXT REFERENCES sources(id),
  evidence_excerpt TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(from_node, to_node, relationship_type, evidence_capture_id)
);
CREATE INDEX IF NOT EXISTS idx_relationships_from ON relationships(from_node);
CREATE INDEX IF NOT EXISTS idx_relationships_to ON relationships(to_node);
CREATE INDEX IF NOT EXISTS idx_relationships_source ON relationships(source_id);
CREATE INDEX IF NOT EXISTS idx_relationships_parent_type ON relationships(from_node, relationship_type, to_node);
CREATE INDEX IF NOT EXISTS idx_relationships_child_type ON relationships(to_node, relationship_type, from_node);

CREATE TABLE IF NOT EXISTS crawl_queue (
  id TEXT PRIMARY KEY,
  canonical_url TEXT NOT NULL UNIQUE,
  status TEXT NOT NULL DEFAULT 'queued' CHECK(status IN ('queued','processing','complete','blocked','failed')),
  discovered_from TEXT,
  priority INTEGER NOT NULL DEFAULT 0,
  attempts INTEGER NOT NULL DEFAULT 0,
  next_attempt_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_error TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_queue_ready ON crawl_queue(status, priority DESC, next_attempt_at);

CREATE TABLE IF NOT EXISTS schema_migrations (
  version TEXT PRIMARY KEY,
  applied_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT OR IGNORE INTO schema_migrations(version) VALUES ('0001_initial');