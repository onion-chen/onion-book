import { getCollection } from 'astro:content';
import { isPublished } from './logic';
import { SITE } from '../config';

const kinds = { posts: 'post', learn: 'lesson', tools: 'tool', lab: 'lab' };

export async function catalog() {
  const now = new Date();
  const entries = [
    ...await getCollection('posts'), ...await getCollection('learn'),
    ...await getCollection('tools'), ...await getCollection('lab'),
  ];
  const orders = new Set<string>();
  const resources = new Map<string, { url: string; title: string; label: string }>();
  for (const entry of entries) {
    const key = entry.collection;
    const id = kinds[key] + '/' + entry.id;
    if (key === 'learn') {
      const order = entry.id.split('/')[0] + '/' + entry.data.order;
      if (orders.has(order)) throw new Error(id + ' 的 order 重复');
      orders.add(order);
    }
    if (!isPublished(entry, now)) continue;
    if (resources.has(id)) throw new Error('重复标识 ' + id);
    resources.set(id, {
      title: entry.data.title,
      url: '/' + key + '/' + entry.id + '/',
      label: SITE.nav.find(item => item.key === key)!.label,
    });
  }
  const published = entries.filter(entry => isPublished(entry, now));
  for (const entry of published) {
    for (const id of entry.data.related) {
      if (!resources.has(id)) throw new Error(entry.id + ' 的关联资源未发布或不存在 ' + id);
    }
  }
  const lessons = published.filter(entry => entry.collection === 'learn')
    .sort((a, b) => a.data.order - b.data.order);
  return { published, lessons, resources };
}
