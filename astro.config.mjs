// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync, readdirSync } from 'node:fs';

/**
 * sitemap lastmod 只使用人工维护的真实日期，不使用构建时间：
 * - 文章、机场档案：各自 frontmatter 的 dateModified
 * - 其他页面：src/data/site.ts 的 dateModified（编辑完成实质修订时手动更新）
 */
function readDates(dir, toPath) {
  /** @type {Record<string,string>} */
  const map = {};
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.md'))) {
    const m = readFileSync(`${dir}/${f}`, 'utf8').match(/"?dateModified"?:\s*"?(\d{4}-\d{2}-\d{2})/);
    if (m) map[toPath(f.replace(/\.md$/, ''))] = m[1];
  }
  return map;
}
const dates = {
  ...readDates('./src/content/articles', (s) => `/articles/${s}/`),
  ...readDates('./src/content/airports', (s) => `/airports/${s}/`),
};
const siteModified = readFileSync('./src/data/site.ts', 'utf8').match(/dateModified:\s*'(\d{4}-\d{2}-\d{2})'/)?.[1];
if (!siteModified) throw new Error('src/data/site.ts 缺少 dateModified');

export default defineConfig({
  site: 'https://ssrjichang.blog',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [
    sitemap({
      filter: (page) => !page.endsWith('/search/') && !page.includes('/404'),
      serialize(item) {
        const d = dates[new URL(item.url).pathname] ?? siteModified;
        item.lastmod = new Date(`${d}T00:00:00+08:00`).toISOString();
        return item;
      },
    }),
  ],
});
