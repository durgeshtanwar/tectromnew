export interface DeskConfig {
  id: string;
  name: string;
  name_en: string;
  slug: string;
  description: string;
  sort_order: number;
  legacyWpCatIds: number[];
}

export const NEWSROOM_CONFIG = {
  siteName: 'Tectrom News',
  tagline: 'Trusted Regional Digital Journalism',
  siteUrl: 'https://example-news.workers.dev',
  lang: 'hi',
  ogLocale: 'hi_IN',
  editionLabel: 'मुख्य संस्करण',
  locationLabel: 'India',
  youtubeUrl: '',
  trustedOrigins: [
    'http://localhost:4321',
    'http://localhost:4322',
  ],
  desks: [
    {
      id: 'desk-local',
      name: 'स्थानीय',
      name_en: 'Local',
      slug: 'local',
      description: 'स्थानीय शहर, प्रशासन और जनजीवन की प्रमुख खबरें।',
      sort_order: 1,
      legacyWpCatIds: [1],
    },
    {
      id: 'desk-state',
      name: 'प्रदेश',
      name_en: 'State',
      slug: 'state',
      description: 'प्रदेश और क्षेत्रीय समाचार।',
      sort_order: 2,
      legacyWpCatIds: [],
    },
    {
      id: 'desk-politics',
      name: 'राजनीति',
      name_en: 'Politics',
      slug: 'politics',
      description: 'राजनीतिक हलचल, चुनाव और नीति-निर्णय।',
      sort_order: 3,
      legacyWpCatIds: [],
    },
    {
      id: 'desk-business',
      name: 'व्यापार',
      name_en: 'Business',
      slug: 'business',
      description: 'व्यापार, निवेश, उद्योग और कृषि समाचार।',
      sort_order: 4,
      legacyWpCatIds: [],
    },
    {
      id: 'desk-sports',
      name: 'खेल',
      name_en: 'Sports',
      slug: 'sports',
      description: 'खेल जगत और प्रतियोगिताएं।',
      sort_order: 5,
      legacyWpCatIds: [],
    },
  ] satisfies DeskConfig[],
  legacyCategoryRedirects: {} as Record<string, string>,
};
