-- Idempotent Seed for tectrom.com (TectraCMS Corporate + Headless Blocks & Forms)
-- Run once after setup-d1.sql and migrations/0027..0035:
-- npx wrangler d1 execute tectrom-com-db --remote --file scripts/seed-site.sql

INSERT OR REPLACE INTO newsroom_settings (
  id, site_name, tagline, edition_label, location_label,
  breaking_enabled, breaking_label, contact_email, contact_phone,
  office_address, footer_about, copyright_text, whatsapp_button_url
) VALUES (
  'default',
  'Tectrom',
  'Edge Web Engineering, Custom SaaS, AI & Performance Growth',
  'Bikaner Studio',
  'Bikaner, Rajasthan',
  0,
  'Update',
  'info@tectrom.com',
  '+91-6375875575',
  'D505, Murlidhar Vyas Colony, Behind Bhootnath Temple, Bikaner, Rajasthan',
  '11+ years & 100+ projects. i-Start Rajasthan recognized technology & growth studio.',
  '© 2026 Tectrom Solutions. All rights reserved.',
  'https://wa.me/916375875575'
);

INSERT OR IGNORE INTO _emdash_menus (id, name, label, locale)
VALUES ('menu-primary', 'primary', 'Primary Navigation', 'en');

INSERT OR IGNORE INTO _emdash_menu_items (id, menu_id, parent_id, label, type, custom_url, sort_order, locale) VALUES
  ('mi-tectrom-services', 'menu-primary', NULL, 'Services', 'custom', '/services', 1, 'en'),
  ('mi-tectrom-work', 'menu-primary', NULL, 'Work', 'custom', '/work', 2, 'en'),
  ('mi-tectrom-insights', 'menu-primary', NULL, 'Insights', 'custom', '/insights', 3, 'en'),
  ('mi-tectrom-about', 'menu-primary', NULL, 'About', 'custom', '/about', 4, 'en'),
  ('mi-tectrom-contact', 'menu-primary', NULL, 'Contact', 'custom', '/contact', 5, 'en');

INSERT OR IGNORE INTO cms_blocks (id, slug, title, block_type, config_json, is_active) VALUES
  ('blk-services-grid', 'services-grid', 'Four Pillars of Engineering & Growth', 'grid', '{}', 1),
  ('blk-portfolio-grid', 'portfolio-grid', 'Selected Case Studies', 'grid', '{}', 1),
  ('blk-testimonials', 'testimonials', 'Client Testimonials', 'testimonials', '{}', 1),
  ('blk-faq', 'faq', 'Frequently Asked Questions', 'faq', '{}', 1);

INSERT OR IGNORE INTO cms_block_items (id, block_id, sort_order, title, subtitle, body, cta_label, cta_url, is_active) VALUES
  ('bi-srv-1', 'blk-services-grid', 1, 'Web & Edge Engineering', '01 / EDGE & WEB', 'High-speed Astro/Next.js websites, Shopify stores, and WordPress-to-Cloudflare D1/R2 migrations.', 'Explore Edge & Web', '/services#web-edge-engineering', 1),
  ('bi-srv-2', 'blk-services-grid', 2, 'Custom SaaS & Product Engineering', '02 / SAAS & PLATFORMS', 'Multi-tenant web apps, APIs, and operations portals backed by ThinkGrades, TectraCMS, and Convia.', 'Explore SaaS Builds', '/services#custom-saas-engineering', 1),
  ('bi-srv-3', 'blk-services-grid', 3, 'AI Agents & Retention Automation', '03 / AI & AUTOMATION', 'Custom AI lead agents, WhatsApp Business API workflows, and Email/SMS retention automation.', 'Explore AI Systems', '/services#ai-agents-automation', 1),
  ('bi-srv-4', 'blk-services-grid', 4, 'Performance Marketing & Organic Growth', '04 / GROWTH & SEO', 'Google & Meta Ads (6X+ ROAS), technical SEO, digital brand authority, and team training.', 'Explore Growth', '/services#performance-marketing-growth', 1),
  ('bi-cs-1', 'blk-portfolio-grid', 1, 'Nidar India — Edge Newsroom', '1,622 Posts Migrated', 'Heritage Dispatch on Astro SSR + Cloudflare D1/R2 with TectraCMS and WebP media.', 'View Work', '/work', 1),
  ('bi-cs-2', 'blk-portfolio-grid', 2, 'Sacchi Baat — Regional Portal', 'Sub-100ms TTFB', 'WordPress-to-Cloudflare migration with PortableText publishing and first-party analytics.', 'View Work', '/work', 1),
  ('bi-cs-3', 'blk-portfolio-grid', 3, 'RES CLF 2026 — Festival SaaS', '4-Role RBAC + QR Gate', 'Bilingual registration platform with HMAC QR passes and mobile gate scanner.', 'View Work', '/work', 1),
  ('bi-cs-4', 'blk-portfolio-grid', 4, 'Sazrika — Paid Acquisition', '6X+ Verified ROAS', 'Full-funnel Google & Meta Ads scaling for a women’s D2C apparel brand.', 'View Work', '/work', 1),
  ('bi-cs-5', 'blk-portfolio-grid', 5, 'M. R. Agraulic Experts', 'Edge Corporate Flagship', 'Contemporary Indian Water Engineering site on Astro + Cloudflare Workers.', 'View Work', '/work', 1),
  ('bi-cs-6', 'blk-portfolio-grid', 6, 'K.G. Mines & Minerals', 'B2B Lead Engine', 'Industrial mineral catalog and Better Auth-protected lead portal.', 'View Work', '/work', 1),
  ('bi-tst-1', 'blk-testimonials', 1, 'Editorial Leadership', 'Dainik Yugpaksh', 'Tectrom transitioned our daily newspaper into a fast, reliable digital portal our desk publishes to in minutes.', '', '', 1),
  ('bi-tst-2', 'blk-testimonials', 2, 'Growth Team', 'Sazrika', 'Our paid campaigns scaled past 6X ROAS with clear attribution and landing page optimization.', '', '', 1),
  ('bi-tst-3', 'blk-testimonials', 3, 'Organizing Committee', 'RES CLF 2026', 'From school registrations to QR gate check-ins, the custom platform handled live festival operations seamlessly.', '', '', 1),
  ('bi-faq-1', 'blk-faq', 1, 'How fast can Tectrom launch a new website or WordPress migration?', '', 'Standard 5-page corporate or clinic sites launch in 1–2 weeks on Cloudflare Workers, preserving SEO URLs and WebP media.', '', '', 1),
  ('bi-faq-2', 'blk-faq', 2, 'Do we own our code, database, and domain?', '', 'Yes. Every Tectrom build is single-tenant and deployed directly to your own Cloudflare account with zero vendor lock-in.', '', '', 1),
  ('bi-faq-3', 'blk-faq', 3, 'Can Tectrom handle both engineering and performance marketing?', '', 'Yes. Our engineering and growth teams collaborate under one roof—combining sub-100ms landing pages with 6X+ ROAS acquisition.', '', '', 1);

INSERT OR IGNORE INTO cms_forms (id, slug, title, fields_json, submit_label, success_message, is_active) VALUES (
  'frm-project-inquiry',
  'project-inquiry',
  'Start Your Project',
  '{"honeypot":true,"fields":[{"name":"name","label":"Full Name","type":"text","required":true,"placeholder":"Your name"},{"name":"email","label":"Work Email","type":"email","required":true,"placeholder":"you@company.com"},{"name":"phone","label":"Phone / WhatsApp","type":"tel","required":true,"placeholder":"+91 98XXXXXXXX"},{"name":"service","label":"Primary Service","type":"select","required":true,"options":["Web & Edge Engineering","Custom SaaS & Product Engineering","AI Agents & Retention Automation","Performance Marketing & SEO"]},{"name":"message","label":"Project Brief & Timeline","type":"textarea","required":true,"placeholder":"Tell us about your goals, timeline, and current stack..."}]}',
  'Send Project Inquiry →',
  'Thank you! Your inquiry has been received by our Bikaner studio. We will respond within 1 business day.',
  1
);

INSERT OR IGNORE INTO cms_pages (id, slug, title, seo_title, seo_description, body_html, sections_json, status) VALUES (
  'pg-about',
  'about',
  'A Decade of Innovation. One Hundred+ Production Launches.',
  'About Tectrom — 11+ Years of Edge Engineering & Growth',
  'Founded by Durgesh Tanwar in Bikaner, Rajasthan. Recognized by i-Start Rajasthan with 100+ projects delivered.',
  '<p>Founded by Durgesh Tanwar in Bikaner, Rajasthan, Tectrom Solutions is an i-Start Rajasthan-recognized technology and growth studio delivering edge websites, custom SaaS applications, AI automation, and 6X+ ROAS paid acquisition.</p>',
  '[]',
  'published'
);
