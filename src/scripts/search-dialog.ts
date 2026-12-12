import { sitePath } from '../utils/site-path';

type PagefindResult = {
  url: string;
  excerpt: string;
  meta: { title?: string; category?: string };
};

type PagefindModule = {
  init?: () => Promise<void>;
  options?: (options: { excerptLength: number; baseUrl: string }) => Promise<void>;
  search: (query: string, options?: { filters: { type: string } }) => Promise<{ results: Array<{ data: () => Promise<PagefindResult> }> }>;
};

const input = document.querySelector<HTMLInputElement>('#search-page-input');
const results = document.querySelector<HTMLUListElement>('#search-page-results');
const statusEl = document.querySelector<HTMLElement>('#search-page-status');

const scope = document.querySelector<HTMLSelectElement>('#scope');
const clear = document.querySelector<HTMLAnchorElement>('#clear-search');

if (input && results && statusEl && scope && clear) {
  document.querySelector('[data-search-fallback]')?.remove();

  let pagefind: Promise<PagefindModule> | null = null;
  let timer: number | undefined;
  let run = 0;

  const load = () => {
    pagefind ??= (async () => {
      const url = sitePath('/pagefind/pagefind.js');
      const mod = (await import(/* @vite-ignore */ url)) as PagefindModule;
      if (typeof mod.init === 'function') await mod.init();
      if (typeof mod.options === 'function') await mod.options({ excerptLength: 30, baseUrl: sitePath('/') });
      return mod;
    })();
    return pagefind;
  };

  const setStatus = (text: string) => {
    statusEl.textContent = text;
  };

  const query = async (value: string) => {
    const current = ++run;
    const params = new URLSearchParams();
    if (value) params.set('q', value);
    if (scope.value) params.set('type', scope.value);
    clear.hidden = !scope.value;
    history.replaceState(null, '', location.pathname + (params.size ? '?' + params : ''));
    results.replaceChildren();
    if (value.length < 2) {
      setStatus('输入至少 2 个字符');
      return;
    }
    setStatus('正在检索');
    try {
      const mod = await load();
      const found = await mod.search(value, scope.value ? { filters: { type: scope.value } } : undefined);
      if (current !== run) return;
      const rows = found.results.slice(0, 20);
      if (rows.length === 0) {
        setStatus('未找到匹配内容，请更换关键词或清除筛选');
        return;
      }
      const data = await Promise.all(rows.map((row) => row.data()));
      if (current !== run) return;
      for (const item of data) {
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.href = item.url;
        const title = document.createElement('strong');
        const labels: Record<string, string> = { posts: '博客', learn: '知识库', tools: '工具', lab: '实验室' };
        title.textContent = labels[new URL(item.url, location.href).pathname.slice(sitePath('/').length).split('/')[0]] + '　' + (item.meta.title ?? item.url);
        const excerpt = document.createElement('span');
        excerpt.innerHTML = item.excerpt;
        link.append(title, excerpt);
        li.append(link);
        results.append(li);
      }
      setStatus(found.results.length > 20 ? '仅展示前 20 条，请缩小关键词范围' : `找到 ${rows.length} 条相关内容`);
    } catch {
      if (current !== run) return;
      setStatus(
        import.meta.env.DEV
          ? '开发模式暂无搜索索引：先运行 npm run build，再刷新本页'
          : '搜索暂不可用，请改用文章归档',
      );
    }
  };

  input.addEventListener('input', () => {
    ++run;
    window.clearTimeout(timer);
    timer = window.setTimeout(() => query(input.value.trim()), 150);
  });

  setStatus('输入至少 2 个字符');

  const params = new URLSearchParams(location.search);
  scope.value = params.get('type') ?? '';
  if (scope.selectedIndex < 0) scope.selectedIndex = 0;
  input.value = params.get('q') ?? '';
  clear.onclick = (event) => {
    event.preventDefault();
    scope.value = '';
    void query(input.value.trim());
  };
  scope.onchange = () => void query(input.value.trim());
  void query(input.value.trim());
}
