import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const pageTypes = ['topic', 'concept', 'asset', 'compare', 'guide', 'thread', 'glossary'] as const;

const domains = [
  'growth',
  'inflation',
  'policy',
  'credit',
  'allocation',
  'industry',
  'company',
] as const;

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
    schema_type: z.enum(['Article', 'FAQPage', 'HowTo']).default('Article'),
    related: z.array(z.string()).optional(),
    tags: z.array(z.string()).optional(),
    confidence: z.string().optional(),
    sources: z.array(z.string()).optional(),
    asset_kind: z.enum(['asset_class', 'index', 'strategy', 'stock', 'etf', 'fund']).optional(),
    asset_tags: z.array(z.string()).optional(),
    region: z.enum(['cn', 'us', 'global']).optional(),
    benchmark: z.string().optional(),
  }),
});

export const collections = { wiki };
