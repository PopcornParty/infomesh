-- INFOMESH lazy website discovery and auto-maintained topic intake.
CREATE TABLE IF NOT EXISTS website_index_state (
  website_node_id TEXT PRIMARY KEY REFERENCES nodes(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','indexed','blocked','empty','failed')),
  sitemap_url TEXT NOT NULL DEFAULT '',
  last_checked_at TEXT,
  next_check_at TEXT,
  page_count INTEGER NOT NULL DEFAULT 0,
  last_error TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_website_index_due ON website_index_state(status,next_check_at);

CREATE TABLE IF NOT EXISTS discovery_queue (
  id TEXT PRIMARY KEY,
  canonical_url TEXT NOT NULL UNIQUE,
  job_type TEXT NOT NULL DEFAULT 'sitemap' CHECK(job_type IN ('website','sitemap','page')),
  status TEXT NOT NULL DEFAULT 'queued' CHECK(status IN ('queued','processing','complete','blocked','failed')),
  priority INTEGER NOT NULL DEFAULT 0,
  attempts INTEGER NOT NULL DEFAULT 0,
  next_attempt_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_error TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_discovery_queue_ready ON discovery_queue(status,priority DESC,next_attempt_at);
INSERT OR IGNORE INTO schema_migrations(version) VALUES ('0002_lazy_discovery');
