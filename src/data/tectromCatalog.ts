export interface ServicePillar {
  slug: string;
  title: string;
  tag: string;
  summary: string;
  capabilities: string[];
  stack: string[];
}

export interface CaseStudy {
  slug: string;
  title: string;
  client: string;
  category: 'Edge & Web' | 'SaaS Products' | 'AI & Growth';
  metric: string;
  summary: string;
  stack: string[];
  url?: string;
}

export const TECTROM_OFFICE = {
  brand: 'Tectrom',
  legalName: 'Tectrom Solutions',
  founder: 'Durgesh Tanwar',
  address: 'D505, Murlidhar Vyas Colony, Behind Bhootnath Temple, Bikaner, Rajasthan',
  phonePrimary: '+91-6375875575',
  phoneSecondary: '+91-9509220170',
  email: 'info@tectrom.com',
  emailAlt: 'tectromsolutions@gmail.com',
  hours: 'Mon–Fri: 09:00 AM – 07:00 PM IST',
  recognition: 'i-Start Rajasthan Recognized • 11+ Years • 100+ Projects Delivered',
};

export const TECTROM_METRICS = [
  { label: 'Engineering & Growth', value: '11+ Yrs', delta: 'Since 2015' },
  { label: 'Production Launches', value: '100+', delta: 'Web, SaaS & Ads' },
  { label: 'Verified Paid Ads ROI', value: '6X+ ROAS', delta: 'D2C & B2B' },
  { label: 'Edge Availability', value: '99.9%', delta: 'Cloudflare Workers' },
];

export const SERVICE_PILLARS: ServicePillar[] = [
  {
    slug: 'web-edge-engineering',
    title: 'Web & Edge Engineering',
    tag: '01 / EDGE & WEB',
    summary:
      'High-speed custom websites, Shopify & e-commerce stores, and zero-downtime WordPress-to-Cloudflare migrations built for sub-100ms global TTFB.',
    capabilities: [
      'Astro SSR + Tailwind CSS v4 on Cloudflare Workers',
      'Custom Shopify & high-converting D2C storefronts',
      'WordPress-to-Cloudflare D1/R2 migrations with WebP & 301 SEO parity',
      'Technical Core Web Vitals & Schema.org structured data',
    ],
    stack: ['Astro', 'Next.js', 'Cloudflare Workers', 'D1 / R2', 'Shopify'],
  },
  {
    slug: 'custom-saas-engineering',
    title: 'Custom SaaS & Product Engineering',
    tag: '02 / SAAS & PLATFORMS',
    summary:
      'End-to-end multi-tenant web applications, APIs, and bespoke operations platforms—proven in production by ThinkGrades, TectraCMS, and Convia.',
    capabilities: [
      'Multi-tenant SaaS architecture & role-based access control',
      'Custom internal operations dashboards & QR/workflow portals',
      'REST/Edge APIs, Better Auth, and transactional email pipelines',
      'Modular design systems & automated CI/CD deployments',
    ],
    stack: ['TypeScript', 'Better Auth', 'Cloudflare D1', 'REST APIs', 'TectraCMS'],
  },
  {
    slug: 'ai-agents-automation',
    title: 'AI Agents & Retention Automation',
    tag: '03 / AI & AUTOMATION',
    summary:
      'Custom AI workflows, WhatsApp Business API automation, and Email/SMS retention systems that turn inbound traffic into booked revenue.',
    capabilities: [
      'Custom AI agents for lead qualification & support triage',
      'WhatsApp Business API broadcasts, alerts & booking flows',
      'Automated Email/SMS lifecycle & abandoned-cart retention',
      'Webhook-driven CRM & Google Sheets / D1 lead pipelines',
    ],
    stack: ['Gemini / LLM APIs', 'WhatsApp API', 'Cloudflare Workflows', 'Webhooks'],
  },
  {
    slug: 'performance-marketing-growth',
    title: 'Performance Marketing & Organic Growth',
    tag: '04 / GROWTH & SEO',
    summary:
      'Data-driven Google & Meta Ads (proven 6X+ ROAS), technical SEO, digital brand authority, and hands-on marketing training for in-house teams.',
    capabilities: [
      'Google Search, Shopping & Meta Ads with 6X+ ROAS attribution',
      'Technical SEO, sitemaps, Search Console & GA4 telemetry',
      'High-converting landing pages & CRO experimentation',
      'Corporate digital marketing & AI workflow training',
    ],
    stack: ['Google Ads', 'Meta Ads', 'GA4', 'Search Console', 'Technical SEO'],
  },
];

export const FLAGSHIP_PRODUCTS = [
  {
    name: 'TectraCMS',
    badge: 'Headless + Edge CMS',
    summary:
      'Single-tenant Astro + Cloudflare D1/R2 CMS powering newsrooms, corporate sites, and clinics with role-based publishing, WebP media, and zero third-party bloat.',
  },
  {
    name: 'ThinkGrades',
    badge: 'EdTech AI SaaS',
    summary:
      'AI-assisted academic assessment, grading, and institutional analytics platform engineered for schools and educators.',
  },
  {
    name: 'Convia',
    badge: 'Conversational Automation',
    summary:
      'Customer engagement and WhatsApp/omnichannel workflow automation platform built to accelerate lead response and retention.',
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: 'nidar-india',
    title: 'Nidar India — Edge Newsroom & 1-Year WP Migration',
    client: 'Nidar India',
    category: 'Edge & Web',
    metric: '1,622 Posts Migrated',
    summary:
      'Heritage Dispatch design on Astro SSR + Cloudflare Workers/D1/R2 with custom /newsroom CMS, WebP inline compression, and zero broken media.',
    stack: ['Astro SSR', 'Cloudflare D1/R2', 'TectraCMS'],
    url: 'https://nidarindia.com',
  },
  {
    slug: 'sacchi-baat',
    title: 'Sacchi Baat — High-Velocity Regional News Portal',
    client: 'Sacchi Baat',
    category: 'Edge & Web',
    metric: 'Sub-100ms Edge TTFB',
    summary:
      'Migrated legacy WordPress newsroom to TectraCMS with PortableText editorial workflows, first-party readership analytics, and D1 Ad Inserter.',
    stack: ['Astro SSR', 'TectraCMS', 'D1 Ad Manager'],
    url: 'https://sacchibaat.in',
  },
  {
    slug: 'res-clf-2026',
    title: 'RES CLF 2026 — Festival Registration & QR Gate Platform',
    client: 'Ramesh English Sr. Sec. School',
    category: 'SaaS Products',
    metric: '4-Role RBAC + QR Gate',
    summary:
      'Bilingual event platform with atomic school/student registration, HMAC-signed QR entry passes, bulk Excel imports, and mobile gate scanner.',
    stack: ['Astro SSR', 'Better Auth', 'Cloudflare D1', 'Send Email'],
    url: 'https://resclf.in',
  },
  {
    slug: 'm-r-agraulic',
    title: 'M. R. Agraulic Experts — Water Engineering Digital Flagship',
    client: 'M. R. Agraulic Experts',
    category: 'Edge & Web',
    metric: '5-Page Edge Build',
    summary:
      'Contemporary Indian Water Engineering brand architecture, project showcase, and CMS-backed service catalog on Cloudflare Workers.',
    stack: ['Astro SSR', 'Cloudflare Workers', 'EmDash'],
    url: 'https://agraulic.com',
  },
  {
    slug: 'kg-mines',
    title: 'K.G. Mines & Minerals — B2B Industrial Lead Engine',
    client: 'K.G. Mines & Minerals',
    category: 'Edge & Web',
    metric: 'B2B Lead Inbox',
    summary:
      'Industrial product catalog and Better Auth-protected inquiry management portal engineered for mineral export and domestic buyers.',
    stack: ['Astro SSR', 'Tailwind v4', 'Cloudflare D1'],
    url: 'https://kgminesandminerals.com',
  },
  {
    slug: 'sazrika',
    title: 'Sazrika — D2C Clothing Brand Paid Acquisition',
    client: 'Sazrika',
    category: 'AI & Growth',
    metric: '6X+ Verified ROAS',
    summary:
      'Full-funnel Meta & Google Ads scaling paired with conversion-focused storefront optimization for a fast-growing women’s apparel brand.',
    stack: ['Meta Ads', 'Google Ads', 'CRO'],
  },
  {
    slug: 'khanna-travels',
    title: 'Khanna Travels — Custom Travel Booking Portal',
    client: 'Khanna Travels',
    category: 'SaaS Products',
    metric: 'Streamlined Ops',
    summary:
      'Custom web portal simplifying day-to-day fleet and booking operations alongside a modern customer-facing brand presence.',
    stack: ['Custom Web App', 'Booking Portal'],
    url: 'https://khannatravels.com',
  },
  {
    slug: 'dainik-yugpaksh',
    title: 'Dainik Yugpaksh — Print-to-Digital News Transformation',
    client: 'Dainik Yugpaksh',
    category: 'Edge & Web',
    metric: 'Real-Time Publishing',
    summary:
      'Modern digital news portal enabling a renowned print daily to publish breaking stories in real time and expand statewide readership.',
    stack: ['News Portal', 'Real-Time CMS'],
  },
  {
    slug: 'dr-chakravarti',
    title: 'Dr. Chakravarti — Speaker & Seminar Booking Platform',
    client: 'Dr. Chakravarti',
    category: 'Edge & Web',
    metric: 'Seminar Bookings',
    summary:
      'Authority platform showcasing speaking programs, events, and resources with frictionless seminar booking flows.',
    stack: ['Web Engineering', 'Booking UX'],
    url: 'https://drchakaravarti.com',
  },
  {
    slug: 'tanauri',
    title: 'Tanauri — Brand & Digital Storefront Engineering',
    client: 'Tanauri',
    category: 'Edge & Web',
    metric: 'D2C Storefront',
    summary:
      'High-speed e-commerce experience engineered for mobile shoppers with clean product merchandising and checkout optimization.',
    stack: ['E-Commerce', 'Performance UX'],
  },
  {
    slug: 'jsk-interiors',
    title: 'JSK Interiors — Architectural Portfolio & Lead Funnel',
    client: 'JSK Interiors',
    category: 'AI & Growth',
    metric: 'Qualified Inquiries',
    summary:
      'Visual-first portfolio and local SEO growth engine driving high-intent residential and commercial interior design inquiries.',
    stack: ['Portfolio Web', 'Local SEO'],
  },
];

export const CLIENT_TESTIMONIALS = [
  {
    quote:
      'Tectrom transitioned our daily newspaper into a fast, reliable digital portal that our editorial desk can publish to in minutes.',
    author: 'Editorial Leadership',
    role: 'Dainik Yugpaksh',
  },
  {
    quote:
      'Our paid campaigns scaled past 6X ROAS with clear attribution and landing page improvements that actually moved revenue.',
    author: 'Growth Team',
    role: 'Sazrika',
  },
  {
    quote:
      'From school registrations to QR gate check-ins, the custom platform handled live festival operations without a single hitch.',
    author: 'Festival Organizing Committee',
    role: 'RES CLF 2026',
  },
];

export const TECTROM_FAQS = [
  {
    q: 'How fast can Tectrom launch a new website or WordPress migration?',
    a: 'Standard 5-page corporate or clinic websites launch in 1–2 weeks using TectraCMS on Cloudflare Workers. WordPress-to-Cloudflare migrations preserve your existing URLs, SEO metadata, and WebP-compressed media with zero downtime.',
  },
  {
    q: 'Do we own our code, database, and domain?',
    a: 'Yes. Every Tectrom build is single-tenant and deployed directly to your own Cloudflare account (Workers, D1, R2, KV) with zero vendor lock-in.',
  },
  {
    q: 'Can Tectrom handle both software engineering and performance marketing?',
    a: 'Yes. Unlike agencies that separate code from acquisition, our engineering and growth teams work together—building fast landing pages, server-side tracking, WhatsApp automation, and 6X+ ROAS ad funnels under one roof.',
  },
  {
    q: 'What AI and automation services do you build?',
    a: 'We build custom AI lead-qualification agents, WhatsApp Business API workflows, automated CRM/Sheets sync, and Email/SMS retention sequences tailored to your operations.',
  },
];
