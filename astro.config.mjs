import { createReadStream, existsSync, statSync } from 'node:fs';
import { extname, join, normalize, sep } from 'node:path';
import { defineConfig } from 'astro/config';

const base = process.env.PAGES_BASE || '/';

const pagefindDir = join(process.cwd(), 'dist', 'pagefind');
const pagefindPrefix = base.replace(/\/$/, '') + '/pagefind/';
const pagefindTypes = new Map([
  ['.js', 'text/javascript; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.wasm', 'application/wasm'],
]);

function pagefindInDev() {
  return {
    name: 'pagefind-in-dev',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if (!req.url || !req.url.startsWith(pagefindPrefix)) return next();
        const relative = decodeURIComponent(req.url.slice(pagefindPrefix.length).split('?')[0]);
        const file = normalize(join(pagefindDir, relative));
        if (!file.startsWith(pagefindDir + sep) || !existsSync(file) || !statSync(file).isFile()) return next();
        res.setHeader('Content-Type', pagefindTypes.get(extname(file)) ?? 'application/octet-stream');
        createReadStream(file).pipe(res);
      });
    },
  };
}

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
  vite: { plugins: [pagefindInDev()] },
  markdown: {
    shikiConfig: { theme: 'github-light-high-contrast' },
    rehypePlugins: [rehypeExternalLinks],
  },
});
