import { getCollection, type CollectionEntry } from 'astro:content';
import {
  buildArchiveEntries,
  buildArchiveGroups,
  buildCategoryStats,
  buildTagStats,
  filterPublished,
  findAdjacent,
  sortPosts,
} from './logic';
import { readingTime } from './reading-time';
import type {
  Adjacent,
  ArchiveEntry,
  ArchiveGroup,
  CategoryKey,
  CategoryStat,
  PostEntry,
  PostSummary,
  TagStat,
} from './types';

export function toSummary(entry: CollectionEntry<'posts'>): PostSummary {
  return {
    slug: entry.id,
    title: entry.data.title,
    description: entry.data.description,
    pubDate: entry.data.pubDate,
    updatedDate: entry.data.updatedDate ?? null,
    category: entry.data.category,
    tags: entry.data.tags,
    featured: entry.data.featured,
    readingMinutes: readingTime(entry.body ?? ''),
  };
}

export async function getPublishedEntries(): Promise<CollectionEntry<'posts'>[]> {
  const entries = await getCollection('posts');
  return filterPublished(entries, new Date());
}

export async function getPublishedPosts(): Promise<PostSummary[]> {
  const entries = await getPublishedEntries();
  return sortPosts(entries.map(toSummary));
}

export async function getFeaturedPosts(limit: number): Promise<PostSummary[]> {
  const posts = await getPublishedPosts();
  return posts.filter((post) => post.featured).slice(0, limit);
}

export async function getRecentPosts(limit: number): Promise<PostSummary[]> {
  const posts = await getPublishedPosts();
  return posts.slice(0, limit);
}

export async function getPostsByTag(tag: string): Promise<ArchiveEntry[]> {
  const entries = buildArchiveEntries(await getPublishedPosts());
  return entries.filter(({ post }) => post.tags.includes(tag));
}

export async function getPostsByCategory(category: CategoryKey): Promise<ArchiveEntry[]> {
  const entries = buildArchiveEntries(await getPublishedPosts());
  return entries.filter(({ post }) => post.category === category);
}

export async function getTagStats(): Promise<TagStat[]> {
  return buildTagStats(await getPublishedPosts());
}

export async function getCategoryStats(): Promise<CategoryStat[]> {
  return buildCategoryStats(await getPublishedPosts());
}

export async function getArchiveGroups(): Promise<ArchiveGroup[]> {
  const entries = buildArchiveEntries(await getPublishedPosts());
  return buildArchiveGroups(entries);
}

export async function getAdjacentPosts(slug: string): Promise<Adjacent> {
  return findAdjacent(await getPublishedPosts(), slug);
}

export async function getPostBySlug(slug: string): Promise<PostEntry | null> {
  const entries = await getPublishedEntries();
  const entry = entries.find((candidate) => candidate.id === slug);
  if (!entry) {
    return null;
  }

  return { ...toSummary(entry), body: entry.body ?? '' };
}
