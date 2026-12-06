/** 生成 docs/seo-keyword-map.md。Title 与 H1 从构建产物读取，需先完成 npm run build。 */
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { groups } from '../src/data/keywords.mjs';

const decode = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#38;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").trim();
const cache = {};
function page(url) {
  if (url in cache) return cache[url];
  const f = `dist${url}index.html`;
  if (!existsSync(f)) return (cache[url] = null);
  const h = readFileSync(f, 'utf8');
  return (cache[url] = { title: decode(h.match(/<title>([\s\S]*?)<\/title>/)[1]), h1: decode(h.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)[1]) });
}

const errors = [];
const seen = new Map();
let n = 0;
let out = `# SEO 候选关键词研究与映射（001–200）

生成命令：\`npm run build\` 后运行 \`npm run keywords\`。

- 没有搜索量、难度或排名数据，本表不做任何此类陈述。
- 200 个词不等于 200 个页面；同义与同意图的词归并到同一 URL。
- 意图代码：C 商业调研，I 信息了解，T 工具/操作，N 导航/信任。
- “状态”表示目标页面是否已构建，不表示已被收录或获得排名。
- “冲突检查”：同一搜索词只指向一个 URL。
- 与其他自有博客的边界：不做 Clash for Windows、Clash 订阅排错、V2Ray 机场、机场导航、机场节点、通用性价比机场等核心词。
`;
const perUrl = {};
for (const g of groups) {
  const count = g.to - g.from + 1;
  if (g.rows.length !== count) errors.push(`${g.cluster}: 应为 ${count} 个，实际 ${g.rows.length}`);
  out += `\n## ${String(g.from).padStart(3, '0')}–${String(g.to).padStart(3, '0')} ${g.cluster}\n\n| 编号 | 搜索词 | 意图 | 内容集群 | 目标 URL | Title | H1 | 状态 | 冲突检查 |\n|---|---|---|---|---|---|---|---|---|\n`;
  for (const [kw, intent, url] of g.rows) {
    n++;
    const key = kw.toLowerCase().replace(/\s+/g, '');
    if (seen.has(key)) errors.push(`重复关键词：${kw}（${seen.get(key)} 与 ${n}）`);
    seen.set(key, n);
    const p = page(url);
    if (!p) errors.push(`目标页面不存在：${kw} → ${url}`);
    perUrl[url] = (perUrl[url] ?? 0) + 1;
    out += `| ${String(n).padStart(3, '0')} | ${kw} | ${intent} | ${g.cluster} | ${url} | ${p?.title.replace(/\|/g, '｜') ?? '—'} | ${p?.h1.replace(/\|/g, '｜') ?? '—'} | ${p ? '页面已构建' : '缺页面'} | 唯一指向 |\n`;
  }
}
out += `\n## 按目标 URL 汇总\n\n| URL | 关键词数 |\n|---|---:|\n${Object.entries(perUrl).sort((a, b) => b[1] - a[1]).map(([u, c]) => `| ${u} | ${c} |`).join('\n')}\n`;
out += `
## 需要留意的近邻意图

| 页面对 | 区分方式 |
|---|---|
| / 与 /articles/2026-ssr-airport-how-to-choose/ | 首页承担“推荐/年度名单”；文章只讲选择方法，SEO 标题不使用“SSR机场推荐 2026” |
| /shadowsocks-airports/ 与 SS 选购指南文章 | 专题页给名单与档案；文章给核对步骤 |
| /shadowsocksr/ 与两篇 SSR 入门/历史文章 | 专题页承担总览词；文章承担参数与时间线细分词 |
| /protocol-comparison/ 与 SS/SSR 区别文章 | 对照页承担“区别”主词；文章承担换协议场景 |
| /ssr-airports/ 与 / | 兼容页回答“哪些支持 SSR”；首页承担 SSR机场 主词 |

“SSR机场排行榜”指向首页的年度研究名单，页面明确说明顺序由站长指定、不是测速排名。“免费 SSR 节点”类词不纳入建设范围。
`;
if (n !== 200) errors.push(`关键词总数 ${n}，应为 200`);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
mkdirSync('docs', { recursive: true });
writeFileSync('docs/seo-keyword-map.md', out, 'utf8');
console.log(`已生成 ${n} 个关键词，指向 ${Object.keys(perUrl).length} 个 URL`);
