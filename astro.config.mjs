// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync, readdirSync } from 'node:fs';

/** 从内容 frontmatter 读取真实更新日期，用于 sitemap lastmod（不使用构建时间）。 */
function articleDates() {
  /** @type {Record<string,string>} */
  const map = {};
  for (const f of readdirSync('./src/content/articles').filter((f) => f.endsWith('.md'))) {
    const m = readFileSync(`./src/content/articles/${f}`, 'utf8').match(/^dateModified:\s*['"]?(\d{4}-\d{2}-\d{2})/m);
    if (m) map[`/articles/${f.replace(/\.md$/, '')}/`] = m[1];
  }
  return map;
}
const dates = articleDates();

export default defineConfig({
  site: 'https://ssrjichang.blog',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      filter: (page) => !page.endsWith('/search/') && !page.includes('/404'),
      serialize(item) {
        const d = dates[new URL(item.url).pathname];
        if (d) item.lastmod = new Date(`${d}T00:00:00+08:00`).toISOString();
        return item;
      },
    }),
  ],
});
