import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const pageTypes = [
  'concept',
  'framework',
  'playbook',
  'case',
  'person',
  'thread',
  'topic',
  'glossary',
] as const;

// OS-Wiki 四大主题域：组织 / 战略 / 人才 / 企业
const domains = ['organization', 'strategy', 'talent', 'company'] as const;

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
      .enum(['Article', 'FAQPage', 'HowTo'])
      .default('Article'),
    related: z.array(z.string()).optional(),
    tags: z.array(z.string()).optional(),
    applicable_series: z.array(z.string()).optional(),
    confidence: z.string().optional(),
    sources: z.array(z.string()).optional(),
  }),
});

export const collections = { wiki };
