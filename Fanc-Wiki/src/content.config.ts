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
  // 财经旧域类型（2026-11-30 老板指令：102 篇旧财经稿重新上线）
  'asset',
  'guide',
  'compare',
] as const;

// OS-Wiki 四大主题域：组织 / 战略 / 人才 / 企业
// OS 四域 + 财经旧域（2026-11-30 老板指令：fanc.aiforworld.cn 同时承载财经旧稿）
const domains = [
  'organization',
  'strategy',
  'talent',
  'company',
  'growth',
  'inflation',
  'policy',
  'credit',
  'allocation',
  'industry',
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
    schema_type: z
      .enum(['Article', 'FAQPage', 'HowTo'])
      .default('Article'),
    related: z.array(z.string()).optional(),
    tags: z.array(z.string()).optional(),
    applicable_series: z.array(z.string()).optional(),
    confidence: z.string().optional(),
    sources: z.array(z.string()).optional(),
    // 财经旧稿字段
    asset_kind: z
      .enum(['asset_class', 'index', 'strategy', 'stock', 'etf', 'fund'])
      .optional(),
    asset_tags: z.array(z.string()).optional(),
    region: z.enum(['cn', 'us', 'global']).optional(),
    benchmark: z.string().optional(),
  }),
});

export const collections = { wiki };
