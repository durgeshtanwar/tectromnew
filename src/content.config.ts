import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string(),
    excerpt: z.string().default(''),
    publishedAt: z.string(),
    featuredImage: z.string().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

const services = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/services' }),
  schema: z.object({
    title: z.string(),
    tag: z.string(),
    order: z.number().default(1),
    discipline: z.string().default('SYSTEMS'),
    summary: z.string(),
    capabilities: z.array(z.string()).default([]),
    stack: z.array(z.string()).default([]),
  }),
});

const caseStudies = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/case-studies' }),
  schema: z.object({
    title: z.string(),
    client: z.string(),
    category: z.enum(['Edge & Web', 'SaaS Products', 'AI & Growth']),
    metric: z.string(),
    summary: z.string(),
    stack: z.array(z.string()).default([]),
    url: z.string().optional(),
    order: z.number().default(1),
    featured: z.boolean().default(false),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    seoTitle: z.string().optional(),
    seoDescription: z.string().optional(),
    template: z.enum(['standard', 'landing', 'service']).default('standard'),
  }),
});

export const collections = {
  posts,
  services,
  'case-studies': caseStudies,
  pages,
};
