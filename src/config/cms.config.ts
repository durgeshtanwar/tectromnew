export type CmsVertical = 'newsroom' | 'corporate' | 'clinic';
export type CmsLocale = 'hi' | 'en';
export type CmsModule =
  | 'articles'
  | 'posts'
  | 'desks'
  | 'stories'
  | 'web_stories'
  | 'ads'
  | 'liveBlog'
  | 'live_blog'
  | 'news_sitemap'
  | 'media'
  | 'menus'
  | 'social'
  | 'google'
  | 'google_kit'
  | 'analytics'
  | 'users'
  | 'settings'
  | 'pages'
  | 'blocks'
  | 'forms';

export interface CmsLabels {
  posts: string;
  newPost: string;
  categories: string;
}

export interface CmsConfig {
  vertical: CmsVertical;
  locale: CmsLocale;
  siteName: string;
  siteUrl: string;
  trustedOrigins: string[];
  corsAllowedOrigins: string[];
  modules: CmsModule[];
  labels: CmsLabels;
}

export const CMS_CONFIG: CmsConfig = {
  vertical: "corporate",
  locale: "en",
  siteName: "Tectrom",
  siteUrl: "https://tectrom.com",
  trustedOrigins: [
    "https://tectrom.com",
    "https://tectrom-com.durgeshprojects.workers.dev",
    'http://localhost:4321',
    'http://localhost:4322',
  ],
  corsAllowedOrigins: ['*'],
  modules: [
      "pages",
      "posts",
      "blocks",
      "forms",
      "media",
      "menus",
      "users",
      "google_kit",
      "analytics"
  ],
  labels: {
      "posts": "Insights",
      "newPost": "New Article",
      "categories": "Topics"
  },
};

const MODULE_ALIASES: Record<string, string[]> = {
  articles: ['articles', 'posts'],
  posts: ['posts', 'articles'],
  google: ['google', 'google_kit'],
  google_kit: ['google_kit', 'google'],
  stories: ['stories', 'web_stories'],
  web_stories: ['web_stories', 'stories'],
  liveBlog: ['liveBlog', 'live_blog'],
  live_blog: ['live_blog', 'liveBlog'],
  settings: ['settings', 'pages', 'users'],
};

export function isModuleEnabled(mod: CmsModule): boolean {
  const candidates = MODULE_ALIASES[mod] || [mod];
  return candidates.some((c) => (CMS_CONFIG.modules as string[]).includes(c));
}

export function getPublicCorsHeaders(requestOrigin?: string | null): Record<string, string> {
  const allowed = CMS_CONFIG.corsAllowedOrigins;
  let allowOrigin = '*';
  if (!allowed.includes('*')) {
    if (requestOrigin && allowed.includes(requestOrigin)) {
      allowOrigin = requestOrigin;
    } else if (allowed.length > 0) {
      allowOrigin = allowed[0];
    }
  }
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}
