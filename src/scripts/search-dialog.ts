type PagefindResult = {
  url: string;
  excerpt: string;
  meta: { title?: string; category?: string };
};

type PagefindModule = {
  init?: () => Promise<void>;
  options?: (options: { excerptLength: number }) => Promise<void>;
  search: (query: string) => Promise<{ results: Array<{ data: () => Promise<PagefindResult> }> }>;
};

const input = document.querySelector<HTMLInputElement>('#search-page-input');
const results = document.querySelector<HTMLUListElement>('#search-page-results');
const statusEl = document.querySelector<HTMLElement>('#search-page-status');

if (input && results && statusEl) {
  document.querySelector('[data-search-fallback]')?.remove();

  let pagefind: Promise<PagefindModule> | null = null;
  let timer: number | undefined;
  let run = 0;

  const load = () => {
    pagefind ??= (async () => {
      const url = '/pagefind/pagefind.js';
      const mod = (await import(/* @vite-ignore */ url)) as PagefindModule;
      if (typeof mod.init === 'function') await mod.init();
      if (typeof mod.options === 'function') await mod.options({ excerptLength: 30 });
      return mod;
    })();
    return pagefind;
  };

  const setStatus = (text: string) => {
    statusEl.textContent = text;
  };

  const query = async (value: string) => {
    const current = ++run;
    results.replaceChildren();
    if (value.length < 2) {
      setStatus('输入至少 2 个字符');
      return;
    }
    setStatus('正在检索');
    try {
      const mod = await load();
      const found = await mod.search(value);
      if (current !== run) return;
      const rows = found.results.slice(0, 20);
      if (rows.length === 0) {
        setStatus('未找到匹配文章');
        return;
      }
      const data = await Promise.all(rows.map((row) => row.data()));
      if (current !== run) return;
      for (const item of data) {
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.href = item.url;
        const title = document.createElement('strong');
        title.textContent = item.meta.title ?? item.url;
        const excerpt = document.createElement('span');
        excerpt.innerHTML = item.excerpt;
        link.append(title, excerpt);
        li.append(link);
        results.append(li);
      }
      setStatus(rows.length === 20 ? '仅展示前 20 条，请缩小关键词范围' : `找到 ${rows.length} 篇相关文章`);
    } catch {
      if (current !== run) return;
      setStatus('搜索暂不可用，请改用文章归档');
    }
  };

  input.addEventListener('input', () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => query(input.value.trim()), 150);
  });

  setStatus('输入至少 2 个字符');
}
