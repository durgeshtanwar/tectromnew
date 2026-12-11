# Tectrom Newsroom Starter (`Astro + EmDash + Better Auth + Cloudflare D1/R2`)

Reusable, production-tested news portal starter for Tectrom Site Factory. Includes:
- **Better Auth** (Email + Password + optional Google OAuth) bridged into EmDash Admin (zero passkey/SMTP friction)
- **Newsroom Client Hub (`/newsroom`)** + **Ad Inserter Manager (`/newsroom/ads`)** linked directly in the EmDash sidebar
- **Dynamic EmDash Menus** with dropdown submenus
- **D1-backed `AdSlot`** placements (`article_after_headline`, `article_mid_body`, `article_after_body`, `sidebar_300x250`)
- **WhatsApp-ready absolute `og:image`** metadata
- **WP REST API → R2 + D1 PortableText** migration script (`scripts/migrate-wp.mjs`)

## Quick Start for a New News Website
1. Copy `starters/tectrom-newsroom/` to `pilot/<client>/site/` and run `npm install`.
2. Edit `newsroom.config.ts` with the client's name, tagline, `siteUrl`, language (`hi` / `en`), and `desks`.
3. Provision Cloudflare resources and update `wrangler.jsonc`:
   ```bash
   npx wrangler d1 create <client>-db
   npx wrangler r2 bucket create <client>-media
   echo n | npx wrangler kv namespace create SESSION
   openssl rand -hex 32 | npx wrangler secret put BETTER_AUTH_SECRET
   ```
4. Deploy once (`npx astro build && npx wrangler deploy`) and `curl` `/` so EmDash initializes its D1 tables, then run:
   ```bash
   npx wrangler d1 execute <client>-db --remote --file scripts/setup-d1.sql
   ```
5. If migrating from WordPress, run:
   ```bash
   node scripts/migrate-wp.mjs --wp-url=https://client-site.com --d1=<client>-db --r2=<client>-media
   ```

## Migration & Admin Overlay Guardrails (Lessons Learned)
These rules are already baked into `starters/tectrom-newsroom/` — preserve them on every new client site:

1. **White-Label Admin Overlay (`src/middleware.ts` + `public/tectrom-admin.css` + `public/tectrom-admin.js`):**
   - Never modify `node_modules/emdash/`. Inject `/tectrom-admin.css` and `/tectrom-admin.js` via `src/middleware.ts` on `/_emdash/admin*` HTML responses (allowed by EmDash CSP `'self'`).
   - Do **not** leave inline `<style>`/`<script>` overrides in `src/middleware.ts`; keep them in `public/tectrom-admin.css` and `public/tectrom-admin.js`.
2. **Dark Mode & Light Mode Contrast:**
   - Never force `body { color: ... !important }` or `main a { color: ... }` across both themes — it breaks EmDash/Kumo's native card text contrast when switching Light ↔ Dark mode.
   - Never probe elements we style (like `header`, `body`, `main`, `aside`) or transparent `rgba(0, 0, 0, 0)` backgrounds when detecting Dark Mode; that causes a self-reinforcing loop where switching Dark → Light stays stuck in Dark Mode.
3. **Explicit `/admin` Route + Better Auth Guard (`src/pages/admin.astro`):**
   - On `@astrojs/cloudflare`, an unmatched `/admin` path returns Astro `404` in production if there is no `src/pages/admin.astro`.
   - Always check `getBetterAuth(origin).api.getSession(...)` inside `src/pages/admin.astro` *before* redirecting to `/_emdash/admin` — otherwise EmDash's external auth middleware throws `401 Authentication failed` before `src/middleware.ts` can redirect to `/sign-in`.
4. **Short `/posts/[slug]` Redirect (`src/pages/posts/[slug].astro`):**
   - EmDash Admin's default post links point to `/posts/<slug>`, while newsrooms use WordPress-style `/[year]/[month]/[day]/[slug]/`. Keep `src/pages/posts/[slug].astro` (`301` redirect to canonical `articleUrl(article)`) so admin links never 404.
5. **External / JSON `featured_image` Format (`src/lib/newsData.ts` + `scripts/migrate-wp.mjs`):**
   - EmDash's Admin edit screen requires `ec_posts.featured_image` to be a JSON object (`{"id":"...","provider":"local","src":"/_emdash/api/media/file/...","filename":"...","mimeType":"...","width":...,"height":...,"alt":"...","storageKey":"..."}`), NOT a bare `media.id` string. `scripts/migrate-wp.mjs` writes this JSON format, and `resolveFeaturedImage()` in `src/lib/newsData.ts` resolves both JSON (`src`, `url`, `storageKey`) and `media.storage_key`.
6. **Client-Side WebP Compression (`public/tectrom-admin.js`):**
   - EmDash's Media Library uses a 3-step flow (`POST /_emdash/api/media/upload-url` → `PUT /_emdash/api/media/[id]/upload` → `POST /_emdash/api/media/[id]/confirm`) in addition to `POST /_emdash/api/media` (`FormData`). Intercept `<input type="file">` `change` and `drop` events in capture phase (as well as `fetch`/`XHR` `FormData`) so all raster uploads (`JPEG`/`PNG`/`WebP`) are resized to max `1600px` width and re-encoded to `image/webp` (`0.82`) while leaving `.svg` and `.gif` untouched.
   - Do not rewrite `PUT /_emdash/api/media/[id]/replace` MIME types (EmDash enforces `replacementMime === sourceMime`).
