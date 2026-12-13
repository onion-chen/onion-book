import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const taxonomyName = z.string().trim().min(1).regex(/^[\p{L}\p{N}][\p{L}\p{N} ._+#-]*$/u);
const date = z.preprocess(value => {
  // Markdown 解析器会把未加引号的纯日期转为 UTC 零点。
  if (value instanceof Date && value.getTime() % 86400000 === 0) {
    value = value.toISOString().slice(0, 10);
  }
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value + 'T00:00:00+08:00';
  return value;
}, z.union([z.date(), z.iso.datetime({ offset: true }).pipe(z.coerce.date())]));
const related = z.array(z.string()).default([]);

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z
    .object({
      title: z.string().min(1).max(80),
      description: z.string().min(10).max(160),
      pubDate: date,
      related,
      updatedDate: date.optional(),
      category: taxonomyName,
      tags: z.array(taxonomyName.max(16)).max(8).default([]),
      draft: z.boolean().default(false),
      featured: z.boolean().default(false),
      cover: z.string().optional(),
    })
    .refine((d) => !d.updatedDate || d.updatedDate >= d.pubDate, {
      message: 'E1005 updatedDate 不得早于 pubDate',
      path: ['updatedDate'],
    })
    .refine((d) => new Set(d.tags).size === d.tags.length, {
      message: 'E1004 tags 不得重复',
      path: ['tags'],
    }),
});

const resource = z.object({
  title: z.string().trim().min(1),
  description: z.string().trim().min(1),
  pubDate: date,
  draft: z.boolean().default(false),
  topics: z.array(z.string()).min(1),
  related,
});

export const collections = {
  posts,
  learn: defineCollection({
    loader: glob({ pattern: '*/*.md', base: './src/content/learn' }),
    schema: resource.extend({ order: z.number().int().positive() }),
  }),
  tools: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/tools' }),
    schema: resource.extend({
      module: z.enum(['coordinate-convert', 'sheet-index', 'map-ruler']),
      order: z.number().int().positive().default(50),
    }),
  }),
  lab: defineCollection({
    loader: glob({ pattern: '*.md', base: './src/content/lab' }),
    schema: resource.extend({ module: z.literal('axis-swap') }),
  }),
};
