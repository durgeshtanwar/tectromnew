import type { APIRoute } from 'astro';
import settings from '../data/settings.json';

export const GET: APIRoute = async () => {
  const origin = settings.siteUrl || 'https://tectrom.com';
  const lines = [
    'User-agent: *',
    'Allow: /',
    'Disallow: /newsroom',
    'Disallow: /admin',
    'Disallow: /dashboard',
    'Disallow: /cms',
    'Disallow: /api/',
    'Disallow: /sign-in',
    'Disallow: /login',
    'Disallow: /_emdash',
    '',
    'User-agent: Meta-ExternalAgent',
    'Disallow: /',
    '',
    'User-agent: Meta-ExternalFetcher',
    'Disallow:',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ];

  return new Response(lines.join('\n'), {
    status: 200,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
