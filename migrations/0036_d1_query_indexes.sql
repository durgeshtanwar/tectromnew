-- Speeds up single-article lookups by slug
CREATE INDEX IF NOT EXISTS idx_ec_posts_slug_status_del
  ON ec_posts(slug, status, deleted_at);
