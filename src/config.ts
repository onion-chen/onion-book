import type { CategoryKey } from './utils/types';

export const SITE = {
  name: '洋葱书',
  latinName: 'Onion Book',
  description: 'GIS 开发者的工程笔记',
  tagline: '把空间数据、前端与后端工程写清楚。',
  email: 'onionbook@example.com',
  nav: [
    { key: 'posts', label: '博客', href: '/posts/' },
    { key: 'learn', label: '知识库', href: '/learn/' },
    { key: 'tools', label: '工具', href: '/tools/' },
    { key: 'lab', label: '实验室', href: '/lab/' },
  ],
};

export const CATEGORIES: { key: CategoryKey; label: string; description: string }[] = [
  {
    key: 'gis',
    label: 'GIS 与空间数据',
    description: '空间数据模型、坐标系、地图可视化、空间分析',
  },
  {
    key: 'frontend',
    label: '前端工程',
    description: 'Astro、Vue、CSS、可访问性、前端性能',
  },
  {
    key: 'backend',
    label: '后端与服务',
    description: 'Go、Spring Boot、API 设计、服务治理',
  },
  {
    key: 'tooling',
    label: '工具与效率',
    description: '编辑器、构建工具、自动化脚本、工作流',
  },
  {
    key: 'essay',
    label: '随笔',
    description: '学习记录、方法论、阶段性复盘',
  },
];

export function categoryLabel(key: CategoryKey): string {
  return CATEGORIES.find((category) => category.key === key)?.label ?? key;
}
