import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const pageTypes = [
  'concept',
  'product',
  'compare',
  'guide',
  'thread',
  'topic',
  'glossary',
] as const;

const domains = ['fundamentals', 'products', 'enterprise'] as const;

const wiki = defineCollection({
  loader: glob({ base: './content', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    slug: z.string(),
    type: z.enum(pageTypes),
    domain: z.enum(domains),
    core_takeaway: z.string(),
    last_updated: z.string(),
    geo_publish: z.boolean().default(true),
    schema_type: z
      .enum(['TechArticle', 'FAQPage', 'HowTo'])
      .default('TechArticle'),
    related: z.array(z.string()).optional(),
    tags: z.array(z.string()).optional(),
    applicable_series: z.array(z.string()).optional(),
    confidence: z.string().optional(),
    sources: z.array(z.string()).optional(),
  }),
});

export const collections = { wiki };
