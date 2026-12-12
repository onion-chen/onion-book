import { siteDate, toTagPath } from './format';
import type {
  Adjacent,
  ArchiveEntry,
  ArchiveGroup,
  CategoryKey,
  CategoryStat,
  PostSummary,
  TagStat,
} from './types';

interface Publishable {
  data: { draft: boolean; pubDate: Date };
}

export function isPublished(entry: Publishable, now: Date): boolean {
  return !entry.data.draft && entry.data.pubDate.getTime() <= now.getTime();
}

export function filterPublished<T extends Publishable>(entries: T[], now: Date): T[] {
  return entries.filter((entry) => isPublished(entry, now));
}

function compareCodeUnits(a: string, b: string): number {
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

export function sortPosts<T extends { slug: string; pubDate: Date }>(posts: T[]): T[] {
  return [...posts].sort((a, b) => {
    const byDate = b.pubDate.getTime() - a.pubDate.getTime();
    if (byDate !== 0) return byDate;
    return a.slug.localeCompare(b.slug);
  });
}

export function buildArchiveEntries(posts: PostSummary[]): ArchiveEntry[] {
  return posts.map((post, index) => ({ post, number: index + 1 }));
}

export function buildTagStats(posts: ReadonlyArray<Pick<PostSummary, 'tags'>>): TagStat[] {
  const counts = new Map<string, number>();
  for (const post of posts) {
    for (const tag of post.tags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1);
    }
  }

  return [...counts.entries()]
    .sort(([tagA, countA], [tagB, countB]) => {
      if (countA !== countB) return countB - countA;
      return compareCodeUnits(tagA, tagB);
    })
    .map(([tag, count]) => ({ tag, count, url: toTagPath(tag) }));
}

export function buildCategoryStats(
  posts: ReadonlyArray<Pick<PostSummary, 'category'>>,
  categories: ReadonlyArray<{ key: CategoryKey; label: string }>,
): CategoryStat[] {
  const counts = new Map<CategoryKey, number>();
  for (const post of posts) {
    counts.set(post.category, (counts.get(post.category) ?? 0) + 1);
  }

  return categories.map(({ key, label }) => ({
    key,
    label,
    count: counts.get(key) ?? 0,
    url: `/categories/${key}/`,
  }));
}

export function buildArchiveGroups(entries: ArchiveEntry[]): ArchiveGroup[] {
  const groups = new Map<number, ArchiveEntry[]>();
  for (const entry of entries) {
    const year = Number(siteDate(entry.post.pubDate).year);
    const items = groups.get(year);
    if (items) {
      items.push(entry);
    } else {
      groups.set(year, [entry]);
    }
  }

  return [...groups.entries()]
    .sort(([yearA], [yearB]) => yearB - yearA)
    .map(([year, items]) => ({ year, items }));
}

export function findAdjacent(sorted: PostSummary[], slug: string): Adjacent {
  const index = sorted.findIndex((post) => post.slug === slug);
  if (index === -1) {
    return { prev: null, next: null };
  }

  return {
    prev: index + 1 < sorted.length ? sorted[index + 1] : null,
    next: index - 1 >= 0 ? sorted[index - 1] : null,
  };
}

export function findPostBySlug(sorted: PostSummary[], slug: string): PostSummary | null {
  return sorted.find((post) => post.slug === slug) ?? null;
}
