import { env } from 'cloudflare:workers';
import { getMenu } from 'emdash';
import { NEWSROOM_CONFIG, type DeskConfig } from '../../newsroom.config';
import { autoEmbedYouTubeLinks } from './videoEmbed';

export interface NavLink {
  label: string;
  href: string;
  children?: NavLink[];
}

export interface Article {
  id: string;
  title: string;
  slug: string;
  dek: string;
  body_html: string;
  published_at: string;
  updated_at: string;
  year: string;
  month: string;
  day: string;
  is_breaking: boolean;
  is_featured: boolean;
  desk_slug: string;
  desk_name: string;
  tags: { name: string; slug: string }[];
  author_name: string;
  author_slug: string;
  featured_image_url: string;
  featured_image_alt: string;
}

const DEFAULT_NAV_ITEMS: NavLink[] = [
  { label: 'होम', href: '/' },
  ...NEWSROOM_CONFIG.desks.map((d) => ({
    label: d.name,
    href: `/category/${d.slug}`,
  })),
];

function mapMenuItems(items: any[]): NavLink[] {
  return (items ?? [])
    .filter((item: any) => item?.label && item?.url)
    .map((item: any) => {
      const children = Array.isArray(item.children) ? mapMenuItems(item.children) : [];
      return {
        label: String(item.label),
        href: String(item.url),
        ...(children.length > 0 ? { children } : {}),
      };
    });
}

export async function getPrimaryMenu(): Promise<NavLink[]> {
  try {
    const db = getD1();
    if (db) {
      const menuRow = await db
        .prepare(`SELECT id FROM _emdash_menus WHERE name = 'primary' LIMIT 1`)
        .first();
      if (menuRow?.id) {
        const res = await db
          .prepare(
            `SELECT id, label, custom_url, parent_id
             FROM _emdash_menu_items
             WHERE menu_id = ?
             ORDER BY sort_order ASC, created_at ASC`
          )
          .bind(menuRow.id)
          .all();
        const rows = (res?.results || []) as {
          id: string;
          label: string;
          custom_url: string | null;
          parent_id: string | null;
        }[];
        const validRows = rows.filter((r) => r.label && r.custom_url);
        if (validRows.length > 0) {
          const childrenByParent = new Map<string, NavLink[]>();
          const topLevel: { id: string; link: NavLink }[] = [];
          for (const r of validRows) {
            const link: NavLink = { label: String(r.label), href: String(r.custom_url) };
            if (r.parent_id) {
              const arr = childrenByParent.get(r.parent_id) ?? [];
              arr.push(link);
              childrenByParent.set(r.parent_id, arr);
            } else {
              topLevel.push({ id: r.id, link });
            }
          }
          return topLevel.map(({ id, link }) => {
            const children = childrenByParent.get(id);
            return children && children.length > 0 ? { ...link, children } : link;
          });
        }
      }
    }
    const menu = await getMenu('primary');
    const mapped = mapMenuItems(menu?.items ?? []);
    return mapped.length > 0 ? mapped : DEFAULT_NAV_ITEMS;
  } catch {
    return DEFAULT_NAV_ITEMS;
  }
}

function getD1(): any {
  try {
    return (env as any)?.DB ?? null;
  } catch {
    return null;
  }
}

function escapeHtml(str = ''): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function portableTextToHtml(blocks: any[]): string {
  const out: string[] = [];
  let inList = false;

  const closeList = () => {
    if (inList) {
      out.push('</ul>');
      inList = false;
    }
  };

  for (const b of blocks) {
    if (!b || typeof b !== 'object') continue;

    if (b._type === 'image') {
      closeList();
      const url = b.asset?.url || b.asset?.src || (b.asset?._ref ? `/_emdash/api/media/file/${b.asset._ref}` : '');
      if (url) {
        out.push(`<p><img src="${escapeHtml(String(url))}" alt="${escapeHtml(String(b.alt || ''))}" loading="lazy" /></p>`);
      }
      continue;
    }

    if (b._type === 'block') {
      const markDefs = Array.isArray(b.markDefs) ? b.markDefs : [];
      const children = Array.isArray(b.children) ? b.children : [];
      const inner = children
        .map((c: any) => {
          let txt = escapeHtml(String(c?.text ?? '')).replace(/\n/g, '<br />');
          const marks: string[] = Array.isArray(c?.marks) ? c.marks : [];
          for (const mk of marks) {
            if (mk === 'strong') txt = `<strong>${txt}</strong>`;
            else if (mk === 'em') txt = `<em>${txt}</em>`;
            else if (mk === 'code') txt = `<code>${txt}</code>`;
            else if (mk === 'strike-through') txt = `<del>${txt}</del>`;
            else {
              const def = markDefs.find((d: any) => d?._key === mk);
              if (def?._type === 'link' && def?.href) {
                txt = `<a href="${escapeHtml(String(def.href))}" target="_blank" rel="noopener noreferrer">${txt}</a>`;
              }
            }
          }
          return txt;
        })
        .join('');

      if (b.listItem) {
        if (!inList) {
          out.push('<ul>');
          inList = true;
        }
        out.push(`<li>${inner}</li>`);
        continue;
      }

      closeList();
      const style = String(b.style || 'normal');
      if (style === 'h1' || style === 'h2') out.push(`<h2>${inner}</h2>`);
      else if (style === 'h3' || style === 'h4') out.push(`<h3>${inner}</h3>`);
      else if (style === 'blockquote') out.push(`<blockquote>${inner}</blockquote>`);
      else if (inner.trim()) out.push(`<p>${inner}</p>`);
    }
  }

  closeList();
  return out.join('\n');
}

function resolveFeaturedImage(row: any): { url: string; alt: string } {
  const fallbackAlt = String(row.media_alt || row.title || '');
  if (row.media_storage_key) {
    return {
      url: `/_emdash/api/media/file/${row.media_storage_key}`,
      alt: fallbackAlt,
    };
  }
  const raw = typeof row.featured_image === 'string' ? row.featured_image.trim() : '';
  if (!raw) return { url: '', alt: fallbackAlt };
  if (raw.startsWith('{')) {
    try {
      const parsed = JSON.parse(raw);
      const url = String(
        parsed?.src ||
          parsed?.url ||
          (parsed?.storageKey ? `/_emdash/api/media/file/${parsed.storageKey}` : '')
      );
      return {
        url,
        alt: String(parsed?.alt || fallbackAlt),
      };
    } catch {
      return { url: '', alt: fallbackAlt };
    }
  }
  if (/^(https?:\/\/|\/)/i.test(raw)) {
    return { url: raw, alt: fallbackAlt };
  }
  return { url: '', alt: fallbackAlt };
}

function mapD1RowToArticle(row: any, index: number, tags: { name: string; slug: string }[]): Article {
  const pub = String(row.published_at ?? new Date().toISOString());
  const [datePart] = pub.split('T');
  const [year = '2026', month = '01', day = '01'] = datePart.split('-');
  let bodyHtml = '';
  if (row.content !== undefined && row.content !== null) {
    try {
      const parsed = typeof row.content === 'string' ? JSON.parse(row.content) : row.content;
      if (Array.isArray(parsed)) {
        bodyHtml = portableTextToHtml(parsed);
      } else {
        bodyHtml = String(parsed?.html ?? '');
      }
    } catch {
      bodyHtml = String(row.content ?? '');
    }
  }

  const defaultDesk = NEWSROOM_CONFIG.desks[0];
  let rawSlug = String(row.desk_slug ?? '');
  let rawName = row.desk_name ? String(row.desk_name) : '';
  if (!rawSlug && typeof row.desk_pair === 'string' && row.desk_pair) {
    const sepIdx = row.desk_pair.indexOf('\t');
    if (sepIdx !== -1) {
      rawSlug = row.desk_pair.slice(0, sepIdx);
      rawName = row.desk_pair.slice(sepIdx + 1);
    } else {
      rawSlug = row.desk_pair;
    }
  }

  return {
    id: String(row.id),
    title: String(row.title ?? ''),
    slug: String(row.slug ?? ''),
    dek: String(row.excerpt ?? ''),
    body_html: bodyHtml ? autoEmbedYouTubeLinks(bodyHtml) : '',
    published_at: pub,
    updated_at: String(row.updated_at ?? pub),
    year,
    month,
    day,
    is_breaking: index < 4,
    is_featured: index === 0,
    desk_slug: rawSlug || defaultDesk?.slug || 'local',
    desk_name: rawName || defaultDesk?.name || 'Local',
    tags,
    author_name: String(row.author_name ?? 'Editorial Desk'),
    author_slug: String(row.author_slug ?? 'desk'),
    ...(() => {
      const img = resolveFeaturedImage(row);
      return {
        featured_image_url: img.url,
        featured_image_alt: img.alt,
      };
    })(),
  };
}

export async function getAllDesks(): Promise<DeskConfig[]> {
  return NEWSROOM_CONFIG.desks;
}

export async function getAllArticles(limit = 100): Promise<Article[]> {
  const db = getD1();
  if (!db) return [];
  try {
    const { results } = await db
      .prepare(
        `SELECT
           p.id, p.slug, p.title, p.excerpt, p.published_at, p.updated_at, p.featured_image,
           m.storage_key AS media_storage_key, m.alt AS media_alt,
           b.display_name AS author_name, b.slug AS author_slug,
           (SELECT t.slug || char(9) || t.label FROM content_taxonomies ct JOIN taxonomies t ON t.id = ct.taxonomy_id
            WHERE ct.collection = 'posts' AND ct.entry_id = p.id AND t.name = 'category' LIMIT 1) AS desk_pair
         FROM ec_posts p
         LEFT JOIN media m ON m.id = p.featured_image
         LEFT JOIN _emdash_bylines b ON b.id = p.primary_byline_id
         WHERE p.status = 'published' AND p.deleted_at IS NULL
         ORDER BY p.published_at DESC
         LIMIT ?`
      )
      .bind(limit)
      .all();

    return (results ?? []).map((r: any, idx: number) => mapD1RowToArticle(r, idx, []));
  } catch {
    return [];
  }
}

export async function getArticlesByDesk(deskSlug: string, limit = 60): Promise<Article[]> {
  const db = getD1();
  if (!db) return [];
  try {
    const { results } = await db
      .prepare(
        `WITH matched_tax AS (
           SELECT id, slug, label
           FROM taxonomies
           WHERE name = 'category' AND slug = ?
         )
         SELECT
           p.id, p.slug, p.title, p.excerpt, p.published_at, p.updated_at, p.featured_image,
           m.storage_key AS media_storage_key, m.alt AS media_alt,
           b.display_name AS author_name, b.slug AS author_slug,
           t.slug AS desk_slug, t.label AS desk_name
         FROM matched_tax t
         JOIN content_taxonomies ct ON ct.taxonomy_id = t.id AND ct.collection = 'posts'
         JOIN ec_posts p ON p.id = ct.entry_id
         LEFT JOIN media m ON m.id = p.featured_image
         LEFT JOIN _emdash_bylines b ON b.id = p.primary_byline_id
         WHERE p.status = 'published' AND p.deleted_at IS NULL
         ORDER BY p.published_at DESC
         LIMIT ?`
      )
      .bind(deskSlug, limit)
      .all();

    return (results ?? []).map((r: any, idx: number) => mapD1RowToArticle(r, idx, []));
  } catch {
    return [];
  }
}

export async function getArticleByDateAndSlug(
  year: string,
  month: string,
  day: string,
  slug: string
): Promise<Article | undefined> {
  const db = getD1();
  if (!db) return undefined;
  try {
    const prefix = `${year}-${month}-${day}%`;
    const row = await db
      .prepare(
        `SELECT
           p.id, p.slug, p.title, p.excerpt, p.content, p.published_at, p.updated_at, p.featured_image,
           m.storage_key AS media_storage_key, m.alt AS media_alt,
           b.display_name AS author_name, b.slug AS author_slug,
           (SELECT t.slug FROM content_taxonomies ct JOIN taxonomies t ON t.id = ct.taxonomy_id
            WHERE ct.collection = 'posts' AND ct.entry_id = p.id AND t.name = 'category' LIMIT 1) AS desk_slug,
           (SELECT t.label FROM content_taxonomies ct JOIN taxonomies t ON t.id = ct.taxonomy_id
            WHERE ct.collection = 'posts' AND ct.entry_id = p.id AND t.name = 'category' LIMIT 1) AS desk_name
         FROM ec_posts p
         LEFT JOIN media m ON m.id = p.featured_image
         LEFT JOIN _emdash_bylines b ON b.id = p.primary_byline_id
         WHERE p.slug = ? AND p.published_at LIKE ? AND p.status = 'published'
         LIMIT 1`
      )
      .bind(slug, prefix)
      .first();

    if (!row) return undefined;

    const tagRes = await db
      .prepare(
        `SELECT t.label AS name, t.slug
         FROM content_taxonomies ct
         JOIN taxonomies t ON t.id = ct.taxonomy_id
         WHERE ct.collection = 'posts' AND ct.entry_id = ? AND t.name = 'post_tag'`
      )
      .bind(row.id)
      .all();
    const tags = (tagRes?.results ?? []).map((t: any) => ({
      name: String(t.name),
      slug: String(t.slug),
    }));
    return mapD1RowToArticle(row, 0, tags);
  } catch {
    return undefined;
  }
}

export async function getArticleBySlug(slug: string): Promise<Article | undefined> {
  const db = getD1();
  if (!db) return undefined;
  try {
    const row = await db
      .prepare(
        `SELECT
           p.id, p.slug, p.title, p.excerpt, p.content, p.published_at, p.updated_at, p.featured_image,
           m.storage_key AS media_storage_key, m.alt AS media_alt,
           b.display_name AS author_name, b.slug AS author_slug,
           (SELECT t.slug FROM content_taxonomies ct JOIN taxonomies t ON t.id = ct.taxonomy_id
            WHERE ct.collection = 'posts' AND ct.entry_id = p.id AND t.name = 'category' LIMIT 1) AS desk_slug,
           (SELECT t.label FROM content_taxonomies ct JOIN taxonomies t ON t.id = ct.taxonomy_id
            WHERE ct.collection = 'posts' AND ct.entry_id = p.id AND t.name = 'category' LIMIT 1) AS desk_name
         FROM ec_posts p
         LEFT JOIN media m ON m.id = p.featured_image
         LEFT JOIN _emdash_bylines b ON b.id = p.primary_byline_id
         WHERE p.slug = ? AND p.status = 'published'
         ORDER BY COALESCE(p.published_at, p.updated_at, p.created_at) DESC
         LIMIT 1`
      )
      .bind(slug)
      .first();

    if (!row) return undefined;
    return mapD1RowToArticle(row, 0, []);
  } catch {
    return undefined;
  }
}

export function formatLocaleDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(NEWSROOM_CONFIG.lang === 'hi' ? 'hi-IN' : 'en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'Asia/Kolkata',
    });
  } catch {
    return iso.slice(0, 10);
  }
}

export function articleUrl(a: Pick<Article, 'year' | 'month' | 'day' | 'slug'>): string {
  return `/${a.year}/${a.month}/${a.day}/${a.slug}/`;
}
