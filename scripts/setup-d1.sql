-- Run once after first deploy:
-- npx wrangler d1 execute nidar-india-db --remote --file scripts/setup-d1.sql

CREATE TABLE IF NOT EXISTS ba_user (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  emailVerified INTEGER NOT NULL DEFAULT 0,
  image TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ba_session (
  id TEXT PRIMARY KEY,
  expiresAt TEXT NOT NULL,
  token TEXT NOT NULL UNIQUE,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  ipAddress TEXT,
  userAgent TEXT,
  userId TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ba_account (
  id TEXT PRIMARY KEY,
  accountId TEXT NOT NULL,
  providerId TEXT NOT NULL,
  userId TEXT NOT NULL,
  accessToken TEXT,
  refreshToken TEXT,
  idToken TEXT,
  accessTokenExpiresAt TEXT,
  refreshTokenExpiresAt TEXT,
  scope TEXT,
  password TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS ba_verification (
  id TEXT PRIMARY KEY,
  identifier TEXT NOT NULL,
  value TEXT NOT NULL,
  expiresAt TEXT NOT NULL,
  createdAt TEXT,
  updatedAt TEXT
);

CREATE TABLE IF NOT EXISTS ad_slots (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  placement TEXT NOT NULL,
  image_url TEXT DEFAULT '',
  target_url TEXT DEFAULT '',
  html_snippet TEXT DEFAULT '',
  desk_slug TEXT DEFAULT 'all',
  is_active INTEGER DEFAULT 1,
  sort_order INTEGER DEFAULT 0,
  starts_at TEXT DEFAULT NULL,
  ends_at TEXT DEFAULT NULL,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS social_links (
  id TEXT PRIMARY KEY,
  platform TEXT NOT NULL,
  label TEXT NOT NULL,
  url TEXT NOT NULL,
  show_header INTEGER DEFAULT 1,
  show_footer INTEGER DEFAULT 1,
  is_active INTEGER DEFAULT 1,
  sort_order INTEGER DEFAULT 0,
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS newsroom_settings (
  id TEXT PRIMARY KEY,
  site_name TEXT NOT NULL,
  tagline TEXT NOT NULL,
  edition_label TEXT NOT NULL,
  location_label TEXT NOT NULL,
  breaking_enabled INTEGER NOT NULL DEFAULT 1,
  breaking_label TEXT NOT NULL DEFAULT 'ब्रेकिंग न्यूज़',
  contact_email TEXT DEFAULT '',
  contact_phone TEXT DEFAULT '',
  office_address TEXT DEFAULT '',
  footer_about TEXT DEFAULT '',
  copyright_text TEXT DEFAULT '',
  updated_at TEXT DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO newsroom_settings (
  id, site_name, tagline, edition_label, location_label,
  breaking_enabled, breaking_label, contact_email, office_address,
  footer_about, copyright_text
) VALUES (
  'default',
  'निडर इंडिया न्यूज़',
  'बीकानेर एवं राजस्थान की निर्भीक आवाज़',
  'बीकानेर संस्करण',
  'बीकानेर, राजस्थान',
  1,
  'ब्रेकिंग न्यूज़',
  'contact@nidarindia.com',
  'बीकानेर, राजस्थान',
  'बीकानेर और राजस्थान की निष्पक्ष, तेज़ और विश्वसनीय पत्रकारिता।',
  '© 2026 Nidar India (nidarindia.com)'
);

CREATE TABLE IF NOT EXISTS newsroom_pages (
  slug TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  updated_at TEXT DEFAULT (datetime('now'))
);

INSERT OR IGNORE INTO newsroom_pages (slug, title, body) VALUES
  ('about', 'हमारे बारे में', 'निडर इंडिया न्यूज़ बीकानेर और राजस्थान की निष्पक्ष, तेज़ और विश्वसनीय डिजिटल पत्रकारिता का मंच है।'),
  ('contact', 'संपर्क करें', 'समाचार, सुझाव या विज्ञापन के लिए बीकानेर न्यूज़रूम डेस्क से संपर्क करें।'),
  ('privacy-policy', 'गोपनीयता नीति', 'निडर इंडिया न्यूज़ पाठकों की निजता का सम्मान करता है और अनावश्यक व्यक्तिगत डेटा एकत्र नहीं करता।');

INSERT OR IGNORE INTO _emdash_menus (id, name, label, locale)
VALUES ('menu-primary', 'primary', 'Primary Navigation', 'en');

INSERT OR IGNORE INTO _emdash_taxonomy_defs (id, name, label, label_singular, hierarchical, collections, locale, translation_group)
VALUES
  ('taxdef_category_hi', 'category', 'Categories', 'Category', 1, '["posts"]', 'hi', 'taxdef_category'),
  ('taxdef_tag_hi', 'tag', 'Tags', 'Tag', 0, '["posts"]', 'hi', 'taxdef_tag');
