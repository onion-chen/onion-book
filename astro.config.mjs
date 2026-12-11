import { defineConfig } from 'astro/config';

function walk(node, fn) {
  fn(node);
  if (node && Array.isArray(node.children)) {
    for (const child of node.children) walk(child, fn);
  }
}

function rehypeExternalLinks() {
  return (tree) => {
    walk(tree, (node) => {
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
  trailingSlash: 'always',
  markdown: {
    shikiConfig: { theme: 'github-light-high-contrast' },
    rehypePlugins: [rehypeExternalLinks],
  },
});
