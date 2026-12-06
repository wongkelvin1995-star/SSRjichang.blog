/** 对 dist/ 做静态 SEO 与链接审计，结果写入 docs/seo-audit-report.md。有错误时退出码为 1。 */
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]));
const files = walk('dist').filter((f) => f.endsWith('.html'));
const toUrl = (f) => '/' + f.replace(/\\/g, '/').replace(/^dist\//, '').replace(/index\.html$/, '');
const decode = (s) => s.replace(/&amp;|&#38;/g, '&').replace(/&quot;|&#34;/g, '"').replace(/&#39;/g, "'");
const pages = new Map(files.map((f) => [toUrl(f), readFileSync(f, 'utf8')]));
const errors = [], warnings = [], rows = [];
const titles = new Map(), descs = new Map();
let links = 0, ld = 0, sponsored = 0, external = 0;
const strip = (h) => h.replace(/<(script|style)[\s\S]*?<\/\1>/g, '');

for (const [url, html] of pages) {
  const body = strip(html);
  const title = decode(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? '');
  const desc = decode(html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '');
  const h1 = body.match(/<h1[\s>]/g)?.length ?? 0;
  const noindex = /<meta name="robots" content="noindex"/.test(html);
  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  if (!title) errors.push(`${url} 缺少 Title`);
  if (!desc) errors.push(`${url} 缺少 Description`);
  if (h1 !== 1) errors.push(`${url} H1 数量 ${h1}`);
  if (!noindex) {
    if (canonical !== `https://ssrjichang.blog${url}`) errors.push(`${url} canonical 异常：${canonical}`);
    if (titles.has(title)) errors.push(`Title 重复：${url} 与 ${titles.get(title)}`);
    if (descs.has(desc)) errors.push(`Description 重复：${url} 与 ${descs.get(desc)}`);
    titles.set(title, url); descs.set(desc, url);
    if (desc.length < 40) warnings.push(`${url} Description 偏短（${desc.length} 字）`);
    if (title.length > 45) warnings.push(`${url} Title 较长（${title.length} 字符），搜索结果中可能被截断`);
  }
  for (const k of ['og:title', 'og:image', 'twitter:card']) if (!html.includes(k)) errors.push(`${url} 缺少 ${k}`);
  let prev = 1;
  for (const m of body.matchAll(/<h([1-4])[\s>]/g)) { const lv = Number(m[1]); if (lv > prev + 1) { warnings.push(`${url} 标题层级跳跃 h${prev}→h${lv}`); break; } prev = lv; }
  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try { const o = JSON.parse(m[1]); ld++; if (/aggregateRating|"review"/.test(m[1])) errors.push(`${url} 含评分/评论结构化数据`); if (!o['@type']) errors.push(`${url} JSON-LD 缺少 @type`); }
    catch { errors.push(`${url} JSON-LD 无法解析`); }
  }
  for (const m of body.matchAll(/<img\b[^>]*>/g)) if (!/\balt="[^"]+"/.test(m[0])) errors.push(`${url} 图片缺少 alt`);
  const ids = [...body.matchAll(/\sid="([^"]+)"/g)].map((x) => x[1]);
  const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
  if (dup.length) errors.push(`${url} 重复 id：${[...new Set(dup)].join(', ')}`);
  for (const m of body.matchAll(/<a\b[^>]*?href="([^"]*)"[^>]*>/g)) {
    const href = decode(m[1]);
    if (/^https?:/.test(href)) {
      external++;
      if (/[?&#]\/?(\?)?code=|code=/.test(href)) { if (/rel="[^"]*sponsored/.test(m[0])) sponsored++; else errors.push(`${url} 推广链接缺少 sponsored：${href}`); }
      continue;
    }
    if (href.startsWith('mailto:')) continue;
    links++;
    const [path, hash] = href.split('#');
    const target = path || url;
    if (pages.has(target)) { if (hash && !pages.get(target).includes(`id="${hash}"`)) errors.push(`${url} 锚点不存在：${href}`); }
    else if (!existsSync(join('dist', target)) || statSync(join('dist', target)).isDirectory()) errors.push(`${url} 内链失效：${href}`);
  }
  rows.push([url, title, desc.length, h1, noindex ? 'noindex' : 'index']);
}

const sitemap = existsSync('dist/sitemap-0.xml') ? readFileSync('dist/sitemap-0.xml', 'utf8') : '';
const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
const indexable = rows.filter((r) => r[4] === 'index').map((r) => r[0]);
for (const u of indexable) if (!locs.includes(u)) errors.push(`sitemap 缺少 ${u}`);
for (const u of locs) if (!indexable.includes(u)) errors.push(`sitemap 多出不可索引页面 ${u}`);
for (const f of ['dist/robots.txt', 'dist/404.html', 'dist/og-default.png', 'dist/pagefind/pagefind-ui.js', 'dist/_headers']) if (!existsSync(f)) errors.push(`缺少 ${f}`);
const inbound = new Set([...pages.values()].flatMap((h) => [...h.matchAll(/href="(\/[^"#]*)/g)].map((m) => m[1])));
for (const u of indexable) if (u !== '/' && !inbound.has(u)) errors.push(`孤立页面：${u}`);
const key = readdirSync('public').find((f) => /^[a-f0-9]{32}\.txt$/.test(f));
if (!key) errors.push('缺少 IndexNow key 文件');

const report = `# SEO 审计报告

由 \`npm run audit:seo\` 针对构建产物自动生成。这是静态技术检查，不代表收录、排名或 Bing 站长工具的结论。

| 项目 | 结果 |
|---|---:|
| HTML 页面 | ${pages.size} |
| 可索引页面 | ${indexable.length} |
| sitemap URL | ${locs.length} |
| 检查的站内链接 | ${links} |
| 外部链接 | ${external} |
| 带 sponsored 的推广链接 | ${sponsored} |
| JSON-LD 区块 | ${ld} |
| IndexNow key 文件 | ${key ? '存在（尚未提交）' : '缺失'} |
| 错误 | ${errors.length} |
| 提醒 | ${warnings.length} |

## 错误

${errors.length ? errors.map((e) => `- ${e}`).join('\n') : '无。'}

## 提醒

${warnings.length ? warnings.map((e) => `- ${e}`).join('\n') : '无。'}

## 页面清单

| URL | Title | Description 字数 | H1 | 索引 |
|---|---|---:|---:|---|
${rows.sort((a, b) => a[0].localeCompare(b[0])).map((r) => `| ${r[0]} | ${r[1].replace(/\|/g, '｜')} | ${r[2]} | ${r[3]} | ${r[4]} |`).join('\n')}

## 部署后才能验证（本次未执行）

- HTTP → HTTPS 与 www → 主域名 301。
- 线上 404 状态码、响应头。
- IndexNow 提交、Bing Webmaster Tools 验证与收录情况。
- 真实网络下的性能指标。
`;
mkdirSync('docs', { recursive: true });
writeFileSync('docs/seo-audit-report.md', report, 'utf8');
console.log(`页面 ${pages.size}，站内链接 ${links}，推广链接 ${sponsored}，错误 ${errors.length}，提醒 ${warnings.length}`);
if (errors.length) { console.log(errors.slice(0, 30).join('\n')); process.exit(1); }
