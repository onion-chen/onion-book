import { defineConfig } from 'astro/config';

const base = process.env.PAGES_BASE || '/';

function walk(node, fn) {
  fn(node);
  if (node && Array.isArray(node.children)) {
    for (const child of node.children) walk(child, fn);
  }
}

function rehypeExternalLinks() {
  return (tree) => {
    walk(tree, (node) => {
      if (node.type === 'element' && base !== '/') {
        for (const attr of ['href', 'src']) {
          const path = node.properties?.[attr];
          if (typeof path === 'string' && /^\/(?!\/)/.test(path)) node.properties[attr] = base + path;
        }
      }
      if (
        node.type === 'element' &&
        node.tagName === 'a' &&
        typeof node.properties?.href === 'string' &&
        /^https?:\/\//.test(node.properties.href)
      ) {
        node.properties.rel = ['noopener', 'noreferrer'];
        node.properties.target = '_blank';
      }
    });
  };
}

export default defineConfig({
  site: process.env.PAGES_ORIGIN,
  base,
  trailingSlash: 'always',
  markdown: {
    shikiConfig: { theme: 'github-light-high-contrast' },
    rehypePlugins: [rehypeExternalLinks],
  },
});
