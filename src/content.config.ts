import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { glob } from 'astro/loaders';

const CATEGORY_KEYS = ['gis', 'frontend', 'backend', 'tooling', 'essay'] as const;

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z
    .object({
      title: z.string().min(1).max(80),
      description: z.string().min(10).max(160),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      category: z.enum(CATEGORY_KEYS),
      tags: z.array(z.string().min(1).max(16)).max(8).default([]),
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

export const collections = { posts };
