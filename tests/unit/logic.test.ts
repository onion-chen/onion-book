import { describe, expect, it } from 'vitest';
import {
  buildArchiveEntries,
  buildArchiveGroups,
  buildCategoryStats,
  buildTagStats,
  filterPublished,
  findAdjacent,
  findPostBySlug,
  sortPosts,
} from '../../src/utils/logic';
import type { PostSummary } from '../../src/utils/types';

const NOW = new Date(2026, 5, 1);

function makePost(overrides: Partial<PostSummary> & { slug: string }): PostSummary {
  return {
    title: overrides.slug,
    description: '一段足够长的描述文本',
    pubDate: new Date(2026, 0, 1),
    updatedDate: null,
    category: 'essay',
    tags: [],
    featured: false,
    readingMinutes: 1,
    ...overrides,
  };
}

function makeEntry(slug: string, pubDate: Date, draft = false) {
  return { id: slug, data: { draft, pubDate } };
}

describe('filterPublished', () => {
  it('排除 draft 文章', () => {
    const entries = [
      makeEntry('a', new Date(2026, 1, 1), true),
      makeEntry('b', new Date(2026, 2, 1)),
    ];
    expect(filterPublished(entries, NOW).map((e) => e.id)).toEqual(['b']);
  });

  it('排除发布日期晚于构建时刻的文章', () => {
    const entries = [
      makeEntry('a', new Date(2026, 3, 1)),
      makeEntry('b', new Date(2026, 8, 1)),
    ];
    expect(filterPublished(entries, NOW).map((e) => e.id)).toEqual(['a']);
  });
});

describe('sortPosts', () => {
  it('同日期按 slug 升序', () => {
    const posts = [
      makePost({ slug: 'b', pubDate: new Date(2026, 0, 1) }),
      makePost({ slug: 'a', pubDate: new Date(2026, 0, 1) }),
    ];
    expect(sortPosts(posts).map((p) => p.slug)).toEqual(['a', 'b']);
  });

  it('发布日期倒序', () => {
    const posts = [
      makePost({ slug: 'old', pubDate: new Date(2025, 0, 1) }),
      makePost({ slug: 'new', pubDate: new Date(2026, 0, 1) }),
    ];
    expect(sortPosts(posts).map((p) => p.slug)).toEqual(['new', 'old']);
  });
});

describe('buildArchiveEntries', () => {
  it('最新文章编号为 1，序列连续', () => {
    const posts = [
      makePost({ slug: 'a', pubDate: new Date(2026, 2, 1) }),
      makePost({ slug: 'b', pubDate: new Date(2026, 1, 1) }),
      makePost({ slug: 'c', pubDate: new Date(2026, 0, 1) }),
    ];
    expect(buildArchiveEntries(posts).map((e) => e.number)).toEqual([1, 2, 3]);
  });
});

describe('buildTagStats', () => {
  it('按计数倒序排列', () => {
    const posts = [
      makePost({ slug: 'a', tags: ['X'] }),
      makePost({ slug: 'b', tags: ['X'] }),
      makePost({ slug: 'c', tags: ['X'] }),
      makePost({ slug: 'd', tags: ['A'] }),
    ];
    expect(buildTagStats(posts).map((s) => s.tag)).toEqual(['X', 'A']);
  });

  it('同计数按 Unicode 升序排列', () => {
    const posts = [makePost({ slug: 'a', tags: ['乙'] }), makePost({ slug: 'b', tags: ['甲'] })];
    expect(buildTagStats(posts).map((s) => s.tag)).toEqual(['乙', '甲']);
  });

  it('输出编码后的标签链接', () => {
    const stats = buildTagStats([makePost({ slug: 'a', tags: ['坐标系'] })]);
    expect(stats[0].url).toBe('/tags/' + encodeURIComponent('坐标系') + '/');
  });
});

describe('buildCategoryStats', () => {
  it('按固定顺序输出 5 个分类与计数', () => {
    const categories = [
      { key: 'gis' as const, label: 'GIS 与空间数据' },
      { key: 'frontend' as const, label: '前端工程' },
      { key: 'backend' as const, label: '后端与服务' },
      { key: 'tooling' as const, label: '工具与效率' },
      { key: 'essay' as const, label: '随笔' },
    ];
    const posts = [
      makePost({ slug: 'a', category: 'gis' }),
      makePost({ slug: 'b', category: 'gis' }),
      makePost({ slug: 'c', category: 'essay' }),
    ];
    const stats = buildCategoryStats(posts, categories);
    expect(stats.map((s) => s.key)).toEqual(['gis', 'frontend', 'backend', 'tooling', 'essay']);
    expect(stats.map((s) => s.count)).toEqual([2, 0, 0, 0, 1]);
  });
});

describe('buildArchiveGroups', () => {
  it('按年份倒序分组', () => {
    const entries = buildArchiveEntries([
      makePost({ slug: 'a', pubDate: new Date(2026, 2, 1) }),
      makePost({ slug: 'b', pubDate: new Date(2025, 5, 1) }),
    ]);
    expect(buildArchiveGroups(entries).map((g) => g.year)).toEqual([2026, 2025]);
  });
});

describe('findAdjacent', () => {
  const sorted = [
    makePost({ slug: 'newest', pubDate: new Date(2026, 2, 1) }),
    makePost({ slug: 'middle', pubDate: new Date(2026, 1, 1) }),
    makePost({ slug: 'oldest', pubDate: new Date(2026, 0, 1) }),
  ];

  it('中间文章同时存在上一篇与下一篇', () => {
    const result = findAdjacent(sorted, 'middle');
    expect(result.prev?.slug).toBe('oldest');
    expect(result.next?.slug).toBe('newest');
  });

  it('最新文章没有下一篇', () => {
    expect(findAdjacent(sorted, 'newest').next).toBeNull();
  });

  it('最旧文章没有上一篇', () => {
    expect(findAdjacent(sorted, 'oldest').prev).toBeNull();
  });

  it('单篇文章两侧均为 null', () => {
    const single = [makePost({ slug: 'only' })];
    const result = findAdjacent(single, 'only');
    expect(result.prev).toBeNull();
    expect(result.next).toBeNull();
  });
});

describe('findPostBySlug', () => {
  const sorted = [makePost({ slug: 'exists' })];

  it('命中返回文章', () => {
    expect(findPostBySlug(sorted, 'exists')?.slug).toBe('exists');
  });

  it('未命中返回 null', () => {
    expect(findPostBySlug(sorted, 'missing')).toBeNull();
  });
});
