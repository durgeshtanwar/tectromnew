import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';
import settings from '../data/settings.json';

export const GET: APIRoute = async () => {
  const origin = settings.siteUrl || 'https://tectrom.com';
  const [posts, services, pages] = await Promise.all([
    getCollection('posts', ({ data }) => !data.draft),
    getCollection('services'),
    getCollection('pages'),
  ]);

  const urls = [
    '/',
    '/about',
    '/services',
    '/work',
    '/insights',
    '/contact',
    ...services.map((s) => `/services/${s.id}`),
    ...posts.map((p) => `/insights/${p.id}`),
    ...pages.map((pg) => `/${pg.id}`),
  ];

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map((u) => `  <url><loc>${origin}${u}</loc></url>`),
    '</urlset>',
  ].join('\n');

  return new Response(xml, {
    status: 200,
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  });
};
