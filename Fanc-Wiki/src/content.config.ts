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
  // 财经域类型（2026-11-30 老板指令：fanc.aiforworld.cn 作为独立财经站存在）
  'asset',
  'guide',
  'compare',
] as const;

// 本站身份 = 五大财经域 + industry 行业域
// 另含 4 个 OS 托管域（organization / strategy / talent / company）：
// 这 13 篇由 scripts/sync-os-content.sh 按清单从 OS-Wiki/content 同步，
// 完整 OS 站独立运行在 https://oswiki.aiforworld.cn
const domains = [
  'growth',
  'inflation',
  'policy',
  'credit',
  'allocation',
  'industry',
  'organization',
  'strategy',
  'talent',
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
    schema_type: z
      .enum(['Article', 'FAQPage', 'HowTo'])
      .default('Article'),
    related: z.array(z.string()).optional(),
    tags: z.array(z.string()).optional(),
    applicable_series: z.array(z.string()).optional(),
    confidence: z.string().optional(),
    sources: z.array(z.string()).optional(),
    // 财经域字段
    asset_kind: z
      .enum(['asset_class', 'index', 'strategy', 'stock', 'etf', 'fund'])
      .optional(),
    asset_tags: z.array(z.string()).optional(),
    region: z.enum(['cn', 'us', 'global']).optional(),
    benchmark: z.string().optional(),
  }),
});

export const collections = { wiki };
