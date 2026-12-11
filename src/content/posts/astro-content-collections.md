---
title: "Astro 内容集合实战"
description: "用内容集合管理 Markdown 文章，构建期完成校验与类型收窄。"
pubDate: 2026-11-18
category: frontend
tags: ["Astro", "内容集合"]
featured: true
---

静态站点最怕的不是页面少，而是内容结构悄悄失控。内容集合把 Markdown 从「一堆文件」变成有 schema 的数据源，字段缺失或类型错误会在构建期直接失败，而不是等到线上才发现某篇文章的日期渲染成了 Invalid Date。

## 内容集合解决了什么

内容集合的核心是加载器加 schema 两件事。加载器负责把目录下的文件读进来并赋予稳定的 slug，schema 负责描述每个字段的类型、默认值与约束。二者结合之后，页面里拿到的数据已经是收窄过的类型，模板中不再需要写防御性判断。

## 一个最小的集合定义

下面的定义把文章列表的约束写死在配置里，标题长度、分类枚举与发布日期都会在构建时校验：

```js
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const posts = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/posts' }),
  schema: z.object({
    title: z.string().min(1).max(80),
    pubDate: z.coerce.date(),
    category: z.enum(['gis', 'frontend', 'backend', 'tooling', 'essay']),
  }),
});

export const collections = { posts };
```

## 派生数据放在构建期

标签统计、年份归档这类派生数据不适合写回源文件，它们应该由页面在构建期基于内容集合计算。统一在一个查询模块里完成过滤、排序和聚合，页面只消费结果，这样编号与顺序在所有页面上保持一致。等文章规模变大，再把计算缓存到模块作用域即可。
